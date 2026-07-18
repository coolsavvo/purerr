import { useState, useEffect } from "react";
import { useApp, isSupabaseConfigured } from "../store";
import { Btn, Card, Badge, Input, SectionHeader } from "../components/ui";
import {
  PINE_STRATEGY_TEMPLATE,
  PINE_ALERT_ONLY_TEMPLATE,
  copyToClipboard,
  testWebhook,
  generateApiKey,
  getWebhookUrl,
  getWebhookLogs,
} from "../lib/webhooks";

// ═══════════════════════════════════════════════════════════
// INTEGRATIONS SCREEN
// ═══════════════════════════════════════════════════════════

type Tab = "setup" | "pinescript" | "logs";

export function Integrations() {
  const { state } = useApp();
  const [tab, setTab] = useState<Tab>("setup");
  const [webhookUrl, setWebhookUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [copied, setCopied] = useState("");
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [testing, setTesting] = useState(false);
  const [webhookLogs, setWebhookLogs] = useState<any[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [pineTab, setPineTab] = useState<"strategy" | "alerts">("strategy");

  // ── Load webhook logs ──────────────────────────────────
  useEffect(() => {
    if (tab === "logs" && state.userId) {
      setLoadingLogs(true);
      getWebhookLogs(state.userId, 30).then((logs) => {
        setWebhookLogs(logs);
        setLoadingLogs(false);
      });
    }
  }, [tab, state.userId]);

  // ── Copy helper ────────────────────────────────────────
  const handleCopy = async (text: string, label: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    }
  };

  // ── Test webhook ───────────────────────────────────────
  const handleTest = async () => {
    if (!webhookUrl || !state.userId) return;
    setTesting(true);
    setTestResult(null);
    const result = await testWebhook(webhookUrl, apiKey, state.userId);
    setTestResult(result);
    setTesting(false);
  };

  // ── Generate API key ───────────────────────────────────
  const handleGenerateKey = () => {
    const key = generateApiKey();
    setApiKey(key);
    handleCopy(key, "api_key");
  };

  // ── Get Supabase project ref ───────────────────────────
  const projectRef = isSupabaseConfigured
    ? (import.meta.env.VITE_SUPABASE_URL as string)?.match(/https:\/\/([^.]+)\.supabase/)?.[1] || "YOUR_PROJECT_REF"
    : "YOUR_PROJECT_REF";

  const defaultWebhookUrl = getWebhookUrl(projectRef);

  return (
    <div className="pb-8 relative">
      {/* Header */}
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// TRADINGVIEW INTEGRATION</div>
            <div className="font-mono font-bold text-white text-lg">Webhooks</div>
            <div className="text-muted text-xs mt-1">Auto-track trades from TradingView alerts.</div>
          </div>
          <Badge color={isSupabaseConfigured ? "#00FF85" : "#FFB800"}>
            {isSupabaseConfigured ? "CONNECTED" : "NOT CONFIGURED"}
          </Badge>
        </div>
      </div>

      {/* Tabs */}
      <div className="px-6 mb-4">
        <div className="flex rounded-[4px] overflow-hidden border border-white/8">
          {([["setup", "⚙️ SETUP"], ["pinescript", "📜 PINESCRIPT"], ["logs", "📡 LOGS"]] as const).map(([v, l]) => (
            <button
              key={v}
              onClick={() => setTab(v as Tab)}
              className={`flex-1 py-2.5 text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer ${tab === v ? "bg-voltage text-white" : "bg-card text-muted hover:text-white"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 space-y-4">
        {/* ── NOT CONFIGURED WARNING ─────────────────────── */}
        {!isSupabaseConfigured && (
          <Card className="border-warn/40">
            <div className="flex items-start gap-3">
              <span className="text-xl mt-0.5">⚠️</span>
              <div>
                <div className="font-mono font-bold text-warn text-sm">Supabase Not Connected</div>
                <p className="text-muted text-xs font-mono mt-1 leading-relaxed">
                  Webhooks require Supabase. Create a <code className="text-voltage">.env</code> file with your{" "}
                  <code className="text-voltage">VITE_SUPABASE_URL</code> and{" "}
                  <code className="text-voltage">VITE_SUPABASE_ANON_KEY</code>, then deploy the Edge Function.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* ── SETUP TAB ──────────────────────────────────── */}
        {tab === "setup" && (
          <div className="space-y-4">
            {/* How It Works */}
            <Card>
              <SectionHeader title="How It Works" sub="The webhook pipeline" />
              <div className="space-y-3">
                {[
                  { step: "1", icon: "📺", title: "TradingView fires alert", desc: "Your PineScript strategy triggers a buy/sell signal on your chart." },
                  { step: "2", icon: "📡", title: "Alert sends webhook", desc: "TradingView POSTs a JSON payload to your Supabase Edge Function URL." },
                  { step: "3", icon: "⚡", title: "Edge Function processes", desc: "The function authenticates the request and inserts the trade into your database." },
                  { step: "4", icon: "📊", title: "PureRR records trade", desc: "The trade appears in your Journal and updates all analytics automatically." },
                ].map((s) => (
                  <div key={s.step} className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-[4px] flex items-center justify-center bg-voltage/10 border border-voltage/30 flex-shrink-0">
                      <span className="text-sm">{s.icon}</span>
                    </div>
                    <div>
                      <div className="font-mono font-bold text-white text-xs">{s.title}</div>
                      <div className="text-muted text-[11px] mt-0.5">{s.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            {/* Webhook URL */}
            <Card>
              <SectionHeader title="Your Webhook URL" sub="Paste this into TradingView" />
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-black/40 border border-white/8 rounded-[4px] px-3 py-2.5 font-mono text-xs text-voltage overflow-x-auto whitespace-nowrap">
                  {isSupabaseConfigured ? defaultWebhookUrl : "https://YOUR_PROJECT.supabase.co/functions/v1/tradingview-webhook"}
                </div>
                <Btn
                  variant="outline"
                  size="sm"
                  onClick={() => handleCopy(
                    isSupabaseConfigured ? defaultWebhookUrl : "https://YOUR_PROJECT.supabase.co/functions/v1/tradingview-webhook",
                    "url"
                  )}
                >
                  {copied === "url" ? "✓ COPIED" : "COPY"}
                </Btn>
              </div>
              <div className="mt-2 text-[10px] font-mono text-muted">
                TradingView → Alerts → Webhook URL → Paste here
              </div>
            </Card>

            {/* API Key */}
            <Card>
              <SectionHeader title="API Key" sub="Authenticate your webhooks" />
              <p className="text-muted text-xs font-mono mb-3 leading-relaxed">
                Add this key to your PineScript alert message for secure authentication.
                Store it in your Supabase <code className="text-voltage">profiles</code> table.
              </p>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-black/40 border border-white/8 rounded-[4px] px-3 py-2.5 font-mono text-xs text-win overflow-x-auto whitespace-nowrap">
                  {apiKey || "prr_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}
                </div>
                <Btn variant="primary" size="sm" onClick={handleGenerateKey}>
                  GENERATE
                </Btn>
                {apiKey && (
                  <Btn variant="outline" size="sm" onClick={() => handleCopy(apiKey, "api_key")}>
                    {copied === "api_key" ? "✓" : "COPY"}
                  </Btn>
                )}
              </div>
              <div className="mt-2 text-[10px] font-mono text-warn">
                ⚠ Save this key — you won't see it again. Store it in your Supabase profiles table.
              </div>
            </Card>

            {/* Test Webhook */}
            <Card>
              <SectionHeader title="Test Connection" sub="Send a test trade" />
              <div className="flex items-center gap-3">
                <Input
                  placeholder="Webhook URL"
                  value={webhookUrl || defaultWebhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                />
                <Btn
                  variant="primary"
                  size="md"
                  loading={testing}
                  onClick={handleTest}
                  disabled={!isSupabaseConfigured}
                >
                  {testing ? "SENDING..." : "SEND TEST"}
                </Btn>
              </div>
              {testResult && (
                <div className={`mt-3 rounded-[4px] p-3 border ${testResult.success ? "border-win/50 bg-win/8" : "border-loss/50 bg-loss/8"}`}>
                  <span className={`text-xs font-mono ${testResult.success ? "text-win" : "text-loss"}`}>
                    {testResult.success ? "✅ " : "❌ "}{testResult.message}
                  </span>
                </div>
              )}
            </Card>

            {/* Deploy Instructions */}
            <Card className="border-voltage/30">
              <SectionHeader title="Deploy Edge Function" sub="One-time setup" />
              <div className="space-y-2">
                <div className="bg-black/40 rounded-[4px] p-3 font-mono text-[11px] text-muted leading-relaxed">
                  <div className="text-white mb-1"># Install Supabase CLI</div>
                  <div className="text-voltage">npm i -g supabase</div>
                  <div className="text-white mt-2 mb-1"># Login and link</div>
                  <div className="text-voltage">supabase login</div>
                  <div className="text-voltage">supabase link --project-ref {projectRef}</div>
                  <div className="text-white mt-2 mb-1"># Deploy the webhook function</div>
                  <div className="text-voltage">supabase functions deploy tradingview-webhook</div>
                  <div className="text-white mt-2 mb-1"># Set environment variables</div>
                  <div className="text-voltage">supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_key</div>
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Btn variant="outline" size="sm" onClick={() => handleCopy(
                    `supabase functions deploy tradingview-webhook`,
                    "deploy"
                  )}>
                    {copied === "deploy" ? "✓ COPIED" : "COPY DEPLOY CMD"}
                  </Btn>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* ── PINESCRIPT TAB ─────────────────────────────── */}
        {tab === "pinescript" && (
          <div className="space-y-4">
            {/* Template selector */}
            <div className="flex rounded-[4px] overflow-hidden border border-white/8">
              {([["strategy", "📈 STRATEGY TEMPLATE"], ["alerts", "🔔 ALERT-ONLY TEMPLATE"]] as const).map(([v, l]) => (
                <button
                  key={v}
                  onClick={() => setPineTab(v as "strategy" | "alerts")}
                  className={`flex-1 py-2.5 text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer ${pineTab === v ? "bg-electric text-white" : "bg-card text-muted hover:text-white"}`}
                >
                  {l}
                </button>
              ))}
            </div>

            {/* Strategy Template */}
            {pineTab === "strategy" && (
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-mono font-bold text-white text-sm">Full Strategy Template</div>
                    <div className="text-muted text-[10px] font-mono mt-0.5">EMA crossover with SL/TP + webhook alerts</div>
                  </div>
                  <Btn variant="primary" size="sm" onClick={() => handleCopy(PINE_STRATEGY_TEMPLATE, "strategy")}>
                    {copied === "strategy" ? "✓ COPIED" : "COPY CODE"}
                  </Btn>
                </div>
                <div className="bg-black/60 rounded-[4px] p-4 overflow-x-auto max-h-[500px] overflow-y-auto">
                  <pre className="text-[10px] font-mono text-muted leading-relaxed whitespace-pre">
                    {PINE_STRATEGY_TEMPLATE}
                  </pre>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="text-[10px] font-mono text-voltage">How to use:</div>
                  <ol className="text-[10px] font-mono text-muted space-y-1 list-decimal list-inside">
                    <li>Open TradingView → Pine Editor (bottom panel)</li>
                    <li>Paste this code → Add to Chart</li>
                    <li>Click ⏰ Alerts → Create Alert → Condition: "PureRR Strategy"</li>
                    <li>Under "Webhook URL" → check "Send webhook" → paste your URL</li>
                    <li>In the Message box, paste the alert JSON (see below)</li>
                    <li>Click Create</li>
                  </ol>
                </div>
              </Card>
            )}

            {/* Alert-Only Template */}
            {pineTab === "alerts" && (
              <Card>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="font-mono font-bold text-white text-sm">Alert-Only Template</div>
                    <div className="text-muted text-[10px] font-mono mt-0.5">For existing strategies — just adds webhook alerts</div>
                  </div>
                  <Btn variant="primary" size="sm" onClick={() => handleCopy(PINE_ALERT_ONLY_TEMPLATE, "alerts")}>
                    {copied === "alerts" ? "✓ COPIED" : "COPY CODE"}
                  </Btn>
                </div>
                <div className="bg-black/60 rounded-[4px] p-4 overflow-x-auto max-h-[500px] overflow-y-auto">
                  <pre className="text-[10px] font-mono text-muted leading-relaxed whitespace-pre">
                    {PINE_ALERT_ONLY_TEMPLATE}
                  </pre>
                </div>
                <div className="mt-3 space-y-2">
                  <div className="text-[10px] font-mono text-voltage">Use this when:</div>
                  <ul className="text-[10px] font-mono text-muted space-y-1 list-disc list-inside">
                    <li>You already have a working strategy on your chart</li>
                    <li>You just want to send trade signals to PureRR</li>
                    <li>Replace the buy/sell conditions with your own logic</li>
                    <li>Adjust the SL/TP multipliers for your instrument</li>
                  </ul>
                </div>
              </Card>
            )}

            {/* Alert Message Template */}
            <Card>
              <SectionHeader title="Alert Message Template" sub="Paste this into the TradingView alert Message box" />
              <div className="bg-black/40 rounded-[4px] p-3 font-mono text-[10px] text-voltage leading-relaxed">
                {`{
  "action": "{{strategy.order.action}}",
  "instrument": "{{ticker}}",
  "price": {{close}},
  "stop_loss": 0,
  "take_profit": 0,
  "timeframe": "{{interval}}",
  "strategy_name": "{{strategy.order.id}}",
  "api_key": "YOUR_API_KEY"
}`}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <Btn variant="outline" size="sm" onClick={() => handleCopy(
                  JSON.stringify({
                    action: "{{strategy.order.action}}",
                    instrument: "{{ticker}}",
                    price: "{{close}}",
                    stop_loss: 0,
                    take_profit: 0,
                    timeframe: "{{interval}}",
                    strategy_name: "{{strategy.order.id}}",
                    api_key: "YOUR_API_KEY",
                  }, null, 2),
                  "alert_msg"
                )}>
                  {copied === "alert_msg" ? "✓ COPIED" : "COPY"}
                </Btn>
              </div>
              <div className="mt-2 text-[10px] font-mono text-warn">
                ⚠ Replace <code>YOUR_API_KEY</code> with your actual key from the Setup tab.
              </div>
            </Card>

            {/* Supported fields */}
            <Card>
              <SectionHeader title="Supported Webhook Fields" sub="JSON payload reference" />
              <div className="space-y-1.5">
                {[
                  { field: "action", type: "string", required: true, desc: '"buy", "sell", or "close"' },
                  { field: "instrument", type: "string", required: true, desc: "TradingView ticker (e.g. EURUSD, NQ)" },
                  { field: "price", type: "number", required: true, desc: "Entry price" },
                  { field: "stop_loss", type: "number", required: false, desc: "Stop loss price" },
                  { field: "take_profit", type: "number", required: false, desc: "Take profit price" },
                  { field: "timeframe", type: "string", required: false, desc: 'Chart interval (e.g. "1H", "4H")' },
                  { field: "strategy_name", type: "string", required: false, desc: "Tag for the trade" },
                  { field: "api_key", type: "string", required: false, desc: "Your PureRR API key" },
                  { field: "message", type: "string", required: false, desc: "Custom notes" },
                ].map((f) => (
                  <div key={f.field} className="flex items-center gap-3 py-1.5 border-b border-white/5 last:border-0">
                    <code className="text-voltage text-[10px] font-mono w-24 flex-shrink-0">{f.field}</code>
                    <span className="text-muted text-[9px] font-mono w-12 flex-shrink-0">{f.type}</span>
                    <Badge color={f.required ? "#FF3D5A" : "#8A8F9E"} className="flex-shrink-0">
                      {f.required ? "REQUIRED" : "OPTIONAL"}
                    </Badge>
                    <span className="text-muted text-[10px] font-mono">{f.desc}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* ── LOGS TAB ───────────────────────────────────── */}
        {tab === "logs" && (
          <div className="space-y-4">
            <Card>
              <div className="flex items-center justify-between mb-3">
                <div className="font-mono font-bold text-white text-sm">Recent Webhooks</div>
                <Btn variant="ghost" size="sm" onClick={() => {
                  if (state.userId) {
                    setLoadingLogs(true);
                    getWebhookLogs(state.userId, 30).then((logs) => {
                      setWebhookLogs(logs);
                      setLoadingLogs(false);
                    });
                  }
                }}>
                  REFRESH
                </Btn>
              </div>

              {!isSupabaseConfigured ? (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2">📡</div>
                  <div className="font-mono text-muted text-sm">Connect Supabase to view webhook logs.</div>
                </div>
              ) : loadingLogs ? (
                <div className="text-center py-8">
                  <div className="w-6 h-6 border-2 border-voltage border-t-transparent rounded-full animate-spin mx-auto" />
                  <div className="font-mono text-muted text-xs mt-2">Loading logs...</div>
                </div>
              ) : webhookLogs.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-3xl mb-2">📭</div>
                  <div className="font-mono text-muted text-sm">No webhooks received yet.</div>
                  <div className="text-muted text-[10px] font-mono mt-1">Send a test from the Setup tab.</div>
                </div>
              ) : (
                <div className="space-y-2">
                  {webhookLogs.map((log: any) => (
                    <div key={log.id} className="flex items-center justify-between py-2.5 px-3 rounded-[4px] bg-black/20 border border-white/5">
                      <div className="flex items-center gap-3">
                        <Badge color={log.status === "success" ? "#00FF85" : "#FF3D5A"}>
                          {log.status?.toUpperCase() || "OK"}
                        </Badge>
                        <div>
                          <div className="font-mono text-white text-xs font-bold">
                            {log.payload?.action?.toUpperCase() || "?"} {log.payload?.instrument || "?"}
                          </div>
                          <div className="text-muted text-[9px] font-mono">
                            @ {log.payload?.price || "?"} · {log.payload?.timeframe || "?"}
                          </div>
                        </div>
                      </div>
                      <div className="text-muted text-[9px] font-mono">
                        {log.created_at ? new Date(log.created_at).toLocaleString() : ""}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* Info about webhook_logs table */}
            {isSupabaseConfigured && (
              <Card className="border-voltage/20">
                <div className="text-[10px] font-mono text-muted leading-relaxed">
                  <span className="text-voltage">Note:</span> Webhook logs require a <code className="text-voltage">webhook_logs</code> table.
                  Add this to your Supabase SQL Editor:
                </div>
                <div className="mt-2 bg-black/40 rounded-[4px] p-3 font-mono text-[10px] text-voltage">
                  {`CREATE TABLE webhook_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(id),
  payload JSONB,
  trade_id UUID,
  status TEXT DEFAULT 'success',
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE webhook_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own logs" ON webhook_logs
  FOR SELECT USING (auth.uid() = user_id);`}
                </div>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
