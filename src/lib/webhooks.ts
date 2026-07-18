// ═══════════════════════════════════════════════════════════
// TRADINGVIEW WEBHOOK INTEGRATION
// ═══════════════════════════════════════════════════════════
// PineScript templates + webhook payload format.
//
// Flow:
//   TradingView Alert → Webhook POST → Supabase Edge Function → trades table
//
// ═══════════════════════════════════════════════════════════

import { supabase, isSupabaseConfigured } from "./supabase";

// ── Webhook Payload Types ─────────────────────────────────
export interface TradingViewPayload {
  action: "buy" | "sell" | "close";
  instrument: string;
  price: number;
  stop_loss?: number;
  take_profit?: number;
  timeframe?: string;
  strategy_name?: string;
  message?: string;
  timestamp?: string;
  // User-provided fields
  user_id?: string;
  api_key?: string;
}

// ── PineScript Templates ──────────────────────────────────

export const PINE_STRATEGY_TEMPLATE = `//@version=6
strategy("PureRR Strategy", overlay=true, default_qty_type=strategy.percent_of_equity, default_qty_value=100)

// ═══════════════════════════════════════════════════════════
// PURE STRATEGY TEMPLATE
// ═══════════════════════════════════════════════════════════
// 1. Replace the ENTRY/EXIT logic below with your own
// 2. Set your Stop Loss and Take Profit levels
// 3. Create an alert from this strategy (see instructions below)
// 4. Set the alert webhook URL to your PureRR endpoint
// ═══════════════════════════════════════════════════════════

// ── INPUTS ────────────────────────────────────────────────
stopLossPips   = input.float(20, "Stop Loss (pips)", minval=1)
takeProfitPips = input.float(40, "Take Profit (pips)", minval=1)

// ── YOUR STRATEGY LOGIC (replace this) ────────────────────
// Example: EMA crossover
fastEMA = ta.ema(close, 9)
slowEMA = ta.ema(close, 21)

longCondition  = ta.crossover(fastEMA, slowEMA)
shortCondition = ta.crossunder(fastEMA, slowEMA)

// ── CALCULATE SL/TP ───────────────────────────────────────
pipSize = syminfo.mintick * 10  // Adjust for your instrument

longSL  = close - (stopLossPips * pipSize)
longTP  = close + (takeProfitPips * pipSize)
shortSL = close + (stopLossPips * pipSize)
shortTP = close - (takeProfitPips * pipSize)

// ── EXECUTE TRADES ────────────────────────────────────────
if longCondition
    strategy.entry("Long", strategy.long)
    strategy.exit("Long Exit", "Long", stop=longSL, limit=longTP)

if shortCondition
    strategy.entry("Short", strategy.short)
    strategy.exit("Short Exit", "Short", stop=shortSL, limit=shortTP)

// ── ALERT MESSAGES ────────────────────────────────────────
// These are sent to your webhook when the alert fires.
// TradingView replaces {{placeholders}} at runtime.

longAlertMessage = '{"action":"buy","instrument":"' + syminfo.ticker + '",' + 
    '"price":' + str.tostring(close) + ',' + 
    '"stop_loss":' + str.tostring(longSL) + ',' + 
    '"take_profit":' + str.tostring(longTP) + ',' + 
    '"timeframe":"' + timeframe.period + '",' + 
    '"strategy_name":"' + str.tostring(strategy.order.id) + '"}'

shortAlertMessage = '{"action":"sell","instrument":"' + syminfo.ticker + '",' + 
    '"price":' + str.tostring(close) + ',' + 
    '"stop_loss":' + str.tostring(shortSL) + ',' + 
    '"take_profit":' + str.tostring(shortTP) + ',' + 
    '"timeframe":"' + timeframe.period + '",' + 
    '"strategy_name":"' + str.tostring(strategy.order.id) + '"}'

// ── ALERT CONDITIONS ──────────────────────────────────────
if longCondition
    alert(longAlertMessage, alert.freq_once_per_bar_close)

if shortCondition
    alert(shortAlertMessage, alert.freq_once_per_bar_close)

// ── PLOTS ─────────────────────────────────────────────────
plot(fastEMA, "Fast EMA", color=color.new(#4D6CFA, 0), linewidth=2)
plot(slowEMA, "Slow EMA", color=color.new(#7B2FFF, 0), linewidth=2)

plotshape(longCondition, "Long", shape.triangleup, location.belowbar, color.new(#00FF85, 0), size=size.small)
plotshape(shortCondition, "Short", shape.triangledown, location.abovebar, color.new(#FF3D5A, 0), size=size.small)
`;

export const PINE_ALERT_ONLY_TEMPLATE = `//@version=6
indicator("PureRR Alert Tracker", overlay=true)

// ═══════════════════════════════════════════════════════════
// PURE ALERT-ONLY TEMPLATE
// ═══════════════════════════════════════════════════════════
// Use this if you already have a strategy and just want
// to send alerts to PureRR for trade tracking.
//
// Replace the conditions below with your own signals.
// ═══════════════════════════════════════════════════════════

// ── YOUR SIGNAL CONDITIONS (replace these) ────────────────
fastEMA = ta.ema(close, 9)
slowEMA = ta.ema(close, 21)

buySignal  = ta.crossover(fastEMA, slowEMA)
sellSignal = ta.crossunder(fastEMA, slowEMA)

// ── STOP/TP LEVELS (adjust these) ─────────────────────────
atrValue = ta.atr(14)
slMultiplier = input.float(1.5, "SL ATR Multiplier")
tpMultiplier = input.float(3.0, "TP ATR Multiplier")

buySL  = close - (atrValue * slMultiplier)
buyTP  = close + (atrValue * tpMultiplier)
sellSL = close + (atrValue * slMultiplier)
sellTP = close - (atrValue * tpMultiplier)

// ── ALERT MESSAGES ────────────────────────────────────────
buyMsg = '{"action":"buy","instrument":"' + syminfo.ticker + '",' + 
    '"price":' + str.tostring(close) + ',' + 
    '"stop_loss":' + str.tostring(buySL) + ',' + 
    '"take_profit":' + str.tostring(buyTP) + ',' + 
    '"timeframe":"' + timeframe.period + '"}'

sellMsg = '{"action":"sell","instrument":"' + syminfo.ticker + '",' + 
    '"price":' + str.tostring(close) + ',' + 
    '"stop_loss":' + str.tostring(sellSL) + ',' + 
    '"take_profit":' + str.tostring(sellTP) + ',' + 
    '"timeframe":"' + timeframe.period + '"}'

// ── FIRE ALERTS ───────────────────────────────────────────
if buySignal
    alert(buyMsg, alert.freq_once_per_bar_close)
    label.new(bar_index, low, "BUY", style=label.style_label_up, color=color.new(#00FF85, 0), textcolor=color.white, size=size.small)

if sellSignal
    alert(sellMsg, alert.freq_once_per_bar_close)
    label.new(bar_index, high, "SELL", style=label.style_label_down, color=color.new(#FF3D5A, 0), textcolor=color.white, size=size.small)
`;

// ── Webhook URL builder ───────────────────────────────────
export function getWebhookUrl(projectRef: string): string {
  return `https://${projectRef}.functions.supabase.co/tradingview-webhook`;
}

// ── API key generator ─────────────────────────────────────
export function generateApiKey(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "prr_";
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// ── Copy to clipboard helper ──────────────────────────────
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand("copy");
    document.body.removeChild(textarea);
    return success;
  }
}

// ── Test webhook (send a test payload) ────────────────────
export async function testWebhook(webhookUrl: string, apiKey: string, userId: string): Promise<{ success: boolean; message: string }> {
  const testPayload: TradingViewPayload = {
    action: "buy",
    instrument: "EURUSD",
    price: 1.08412,
    stop_loss: 1.08212,
    take_profit: 1.08812,
    timeframe: "1H",
    strategy_name: "PureRR_Test",
    user_id: userId,
    api_key: apiKey,
  };

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testPayload),
    });

    if (response.ok) {
      return { success: true, message: "Test trade sent successfully! Check your journal." };
    }

    const errorData = await response.json().catch(() => ({}));
    return {
      success: false,
      message: `Webhook returned ${response.status}: ${errorData.error || response.statusText}`,
    };
  } catch (err) {
    return {
      success: false,
      message: `Connection failed: ${err instanceof Error ? err.message : "Unknown error"}`,
    };
  }
}

// ── Fetch recent webhook logs ─────────────────────────────
export async function getWebhookLogs(userId: string, limit = 20) {
  if (!isSupabaseConfigured) return [];

  const { data, error } = await supabase
    .from("webhook_logs")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("[PureRR] Failed to fetch webhook logs:", error);
    return [];
  }

  return data || [];
}
