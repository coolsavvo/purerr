// ═══════════════════════════════════════════════════════════
// TRADINGVIEW WEBHOOK → SUPABASE EDGE FUNCTION
// ═══════════════════════════════════════════════════════════
//
// This function receives TradingView webhook alerts and
// inserts them into the Supabase `trades` table.
//
// DEPLOY:
//   1. Install Supabase CLI: npm i -g supabase
//   2. Login: supabase login
//   3. Link: supabase link --project-ref YOUR_PROJECT_REF
//   4. Deploy: supabase functions deploy tradingview-webhook
//
// WEBHOOK URL:
//   https://YOUR_PROJECT_REF.functions.supabase.co/tradingview-webhook
//
// TRADINGVIEW SETUP:
//   1. Open your chart → Alerts → Create Alert
//   2. Condition: Your strategy/indicator
//   3. Options → Webhook URL: paste the URL above
//   4. Message: use the JSON template from PineScript
//
// ═══════════════════════════════════════════════════════════

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface TradingViewPayload {
  action: "buy" | "sell" | "close";
  instrument: string;
  price: number;
  stop_loss?: number;
  take_profit?: number;
  timeframe?: string;
  strategy_name?: string;
  message?: string;
  timestamp?: string;
  user_id?: string;
  api_key?: string;
}

serve(async (req: Request) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  // Only accept POST
  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ error: "Method not allowed. Use POST." }),
      { status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  try {
    const payload: TradingViewPayload = await req.json();

    // ── Validate required fields ─────────────────────────
    if (!payload.action || !payload.instrument || !payload.price) {
      return new Response(
        JSON.stringify({
          error: "Missing required fields: action, instrument, price",
          received: payload,
        }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!["buy", "sell", "close"].includes(payload.action)) {
      return new Response(
        JSON.stringify({ error: `Invalid action: ${payload.action}. Must be buy, sell, or close.` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Authenticate user ────────────────────────────────
    // Method 1: API key (preferred for webhooks)
    // Method 2: Bearer token from Supabase Auth
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    // Use service role key for server-side operations
    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

    let userId: string | null = null;

    if (payload.api_key) {
      // ── API Key authentication ───────────────────────
      // Look up the user by their API key in the profiles table
      // You'll need to add an api_key column to profiles:
      //   ALTER TABLE public.profiles ADD COLUMN api_key TEXT UNIQUE;
      const { data: profile, error: profileError } = await supabaseAdmin
        .from("profiles")
        .select("id")
        .eq("api_key", payload.api_key)
        .single();

      if (profileError || !profile) {
        return new Response(
          JSON.stringify({ error: "Invalid API key" }),
          { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      userId = profile.id;
    } else if (payload.user_id) {
      // ── User ID provided (less secure, for testing) ──
      userId = payload.user_id;
    } else {
      // ── Try Bearer token ─────────────────────────────
      const authHeader = req.headers.get("Authorization");
      if (authHeader?.startsWith("Bearer ")) {
        const token = authHeader.replace("Bearer ", "");
        const supabaseUser = createClient(supabaseUrl, supabaseAnonKey, {
          global: { headers: { Authorization: `Bearer ${token}` } },
        });
        const { data: { user } } = await supabaseUser.auth.getUser();
        if (user) userId = user.id;
      }
    }

    if (!userId) {
      return new Response(
        JSON.stringify({ error: "Authentication required. Provide api_key, user_id, or Bearer token." }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Get user's profile for defaults ─────────────────
    const { data: userProfile } = await supabaseAdmin
      .from("profiles")
      .select("account_size, risk_per_trade")
      .eq("id", userId)
      .single();

    const accountSize = userProfile?.account_size || 10000;
    const riskPct = userProfile?.risk_per_trade || 1;
    const riskAmount = accountSize * (riskPct / 100);

    // ── Calculate trade metrics ─────────────────────────
    const direction = payload.action === "buy" ? "long" : payload.action === "sell" ? "short" : "long";
    const entry = payload.price;
    const stopLoss = payload.stop_loss || 0;
    const takeProfit = payload.take_profit || 0;

    let rr = 0;
    let pips = 0;

    if (stopLoss > 0 && takeProfit > 0) {
      const riskPips = Math.abs(entry - stopLoss);
      const rewardPips = Math.abs(takeProfit - entry);
      rr = riskPips > 0 ? +(rewardPips / riskPips).toFixed(2) : 0;
      pips = +riskPips.toFixed(5);
    }

    // ── Insert trade ────────────────────────────────────
    const tradeRow = {
      user_id: userId,
      timestamp: payload.timestamp || new Date().toISOString(),
      instrument: payload.instrument.toUpperCase(),
      direction,
      entry,
      stop: stopLoss,
      target: takeProfit,
      exit_price: null,
      result: null, // Will be set when trade closes
      rr,
      risk_amount: riskAmount,
      reward_amount: +(riskAmount * rr).toFixed(2),
      pips,
      tags: payload.strategy_name ? [payload.strategy_name] : [],
      timeframe: payload.timeframe || "1H",
      session: getSessionFromTime(),
      rules_followed: true,
      stop_moved: false,
      early_exit: false,
      revenge_trade: false,
      fomo_trade: false,
      emotion: "locked_in",
      conviction: 3,
      notes: payload.message || `Auto-imported from TradingView${payload.strategy_name ? ` (${payload.strategy_name})` : ""}`,
      is_backtest: false,
    };

    const { data: insertedTrade, error: insertError } = await supabaseAdmin
      .from("trades")
      .insert(tradeRow)
      .select()
      .single();

    if (insertError) {
      console.error("[Webhook] Insert error:", insertError);
      return new Response(
        JSON.stringify({ error: "Failed to insert trade", details: insertError.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // ── Log the webhook ─────────────────────────────────
    // Optional: insert into a webhook_logs table for debugging
    await supabaseAdmin.from("webhook_logs").insert({
      user_id: userId,
      payload: JSON.parse(JSON.stringify(payload)),
      trade_id: insertedTrade.id,
      status: "success",
    }).catch(() => {
      // webhook_logs table may not exist — ignore
    });

    // ── Return success ──────────────────────────────────
    return new Response(
      JSON.stringify({
        success: true,
        message: `Trade recorded: ${direction.toUpperCase()} ${payload.instrument} @ ${entry}`,
        trade_id: insertedTrade.id,
        rr,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    console.error("[Webhook] Error:", err);
    return new Response(
      JSON.stringify({ error: "Internal server error", details: String(err) }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

// ── Helper: determine trading session from current time ──
function getSessionFromTime(): string {
  const now = new Date();
  const utcHour = now.getUTCHours();

  // London: 07:00–16:00 UTC
  // New York: 12:00–21:00 UTC
  // Asian: 00:00–09:00 UTC
  // Overlap: 12:00–16:00 UTC (London + NY)

  if (utcHour >= 12 && utcHour < 16) return "overlap";
  if (utcHour >= 7 && utcHour < 16) return "london";
  if (utcHour >= 12 && utcHour < 21) return "newyork";
  if (utcHour >= 0 && utcHour < 9) return "asian";
  return "london";
}
