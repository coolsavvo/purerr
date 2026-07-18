import { useState } from "react";
import { useApp } from "../store";
import { signOut } from "../lib/db";
import { isSupabaseConfigured } from "../lib/supabase";
import { Btn, Input, Select, Slider, Stepper, ChipGroup, Card, Badge } from "../components/ui";
import { ManualKillSwitch } from "./PreFlight";

export function Settings() {
  const { state, dispatch } = useApp();
  const u = state.user!;
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...u });

  const save = () => {
    dispatch({ type: "SET_USER", user: form });
    setEditing(false);
  };

  const sections = [
    {
      title: "My Trading Rules",
      sub: "Every change is logged and reviewed by your AI coach",
      content: (
        <div className="space-y-4">
          <Select label="Trading Style" value={form.tradingStyle} onChange={(v) => setForm({ ...form, tradingStyle: v as any })} options={[{ value: "forex", label: "Forex" }, { value: "futures", label: "Futures" }, { value: "both", label: "Both" }]} />
          <Input label="Account Size" type="number" prefix="$" value={form.accountSize} onChange={(e) => setForm({ ...form, accountSize: +e.target.value })} />
          <Slider label="Risk Per Trade" value={form.riskPerTrade} min={0.25} max={5} step={0.25} onChange={(v) => setForm({ ...form, riskPerTrade: v })} unit="%" />
          <Slider label="Max Daily Loss" value={form.maxDailyLoss} min={1} max={10} step={0.5} onChange={(v) => setForm({ ...form, maxDailyLoss: v })} unit="%" />
          <Stepper label="Max Trades Per Day" value={form.maxTradesPerDay} min={1} max={10} onChange={(v) => setForm({ ...form, maxTradesPerDay: v })} />
          <Stepper label="Max Consecutive Losses" value={form.maxConsecutiveLosses} min={1} max={5} onChange={(v) => setForm({ ...form, maxConsecutiveLosses: v })} />
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Approved Sessions</label>
            <ChipGroup multi options={[{ value: "london", label: "London" }, { value: "newyork", label: "New York" }, { value: "asian", label: "Asian" }, { value: "overlap", label: "Overlap" }]} selected={form.approvedSessions} onChange={(v: string[]) => setForm({ ...form, approvedSessions: v })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input label="Trading Hours From" type="time" value={form.approvedHours.start} onChange={(e) => setForm({ ...form, approvedHours: { ...form.approvedHours, start: e.target.value } })} />
            <Input label="Trading Hours To" type="time" value={form.approvedHours.end} onChange={(e) => setForm({ ...form, approvedHours: { ...form.approvedHours, end: e.target.value } })} />
          </div>
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Minimum RR Ratio</label>
            <ChipGroup options={[{ value: "1", label: "1:1" }, { value: "1.5", label: "1:1.5" }, { value: "2", label: "1:2" }, { value: "2.5", label: "1:2.5" }, { value: "3", label: "1:3" }]} selected={String(form.minRR)} onChange={(v: string) => setForm({ ...form, minRR: +v })} />
          </div>
          <div className="flex gap-3">
            <Btn variant="ghost" fullWidth onClick={() => setEditing(false)}>Cancel</Btn>
            <Btn variant="primary" fullWidth glow onClick={save}>SAVE CHANGES</Btn>
          </div>
        </div>
      ),
    },
  ];

  return (
    <div className="pb-8 relative max-w-3xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// SETTINGS</div>
        <div className="font-mono font-bold text-white text-lg">Settings & Profile</div>
      </div>

      <div className="px-6 space-y-4">
        {/* Profile Card */}
        <Card>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-lg flex items-center justify-center font-mono font-black text-xl"
                 style={{ background: "linear-gradient(135deg, #4D6CFA, #7B2FFF)" }}>
              {u.name[0]?.toUpperCase() || "T"}
            </div>
            <div>
              <div className="font-mono font-bold text-white text-lg">{u.name}</div>
              <div className="text-muted text-xs font-mono">{u.email}</div>
              <div className="flex items-center gap-2 mt-1">
                <Badge color={u.isPro ? "#7B2FFF" : "#8A8F9E"}>{u.isPro ? "PRO" : "FREE"}</Badge>
                <span className="text-[9px] font-mono text-muted">
                  Since {new Date(u.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Kill Switch */}
        <div>
          <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Emergency Control</div>
          <ManualKillSwitch />
        </div>

        {/* Trading Rules */}
        {editing ? (
          <Card>{sections[0].content}</Card>
        ) : (
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-mono font-bold text-white text-sm">Trading Rules</div>
                <div className="text-muted text-[10px] font-mono">Your personal trading guardrails</div>
              </div>
              <Btn variant="outline" size="sm" onClick={() => { setForm({ ...u }); setEditing(true); }}>EDIT</Btn>
            </div>
            <div className="space-y-2">
              {[
                ["Trading Style", u.tradingStyle.toUpperCase()],
                ["Account Size", `$${u.accountSize.toLocaleString()}`],
                ["Risk Per Trade", `${u.riskPerTrade}%`],
                ["Max Daily Loss", `${u.maxDailyLoss}%`],
                ["Max Trades/Day", `${u.maxTradesPerDay}`],
                ["Max Consecutive Losses", `${u.maxConsecutiveLosses}`],
                ["Sessions", u.approvedSessions.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(", ")],
                ["Trading Hours", `${u.approvedHours.start} — ${u.approvedHours.end}`],
                ["Min RR Ratio", `1:${u.minRR}`],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs font-mono text-muted">{k}</span>
                  <span className="text-xs font-mono font-bold text-white">{v}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Subscription */}
        <Card>
          <div className="font-mono font-bold text-white text-sm mb-2">Subscription</div>
          <div className="flex items-center justify-between">
            <div>
              <Badge color={u.isPro ? "#7B2FFF" : "#8A8F9E"}>{u.isPro ? "PRO PLAN" : "FREE PLAN"}</Badge>
              {u.isPro && <div className="text-muted text-[10px] font-mono mt-1">$29/month · Next billing: Jan 15, 2026</div>}
            </div>
            {!u.isPro && (
              <Btn variant="purple" size="sm" glow onClick={() => dispatch({ type: "SET_USER", user: { isPro: true } })}>
                UPGRADE
              </Btn>
            )}
          </div>
        </Card>

        {/* Data & Privacy */}
        <Card>
          <div className="font-mono font-bold text-white text-sm mb-3">Data & Privacy</div>
          <div className="space-y-2">
            <Btn variant="ghost" size="sm" fullWidth onClick={() => {
              const data = JSON.stringify(state.trades, null, 2);
              const blob = new Blob([data], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url; a.download = "purerr_trades.json"; a.click();
            }}>
              📥 EXPORT TRADE DATA (CSV)
            </Btn>
            <button
              onClick={() => {
                localStorage.removeItem("purerr_state");
                window.location.reload();
              }}
              className="w-full text-center text-loss text-xs font-mono py-2 hover:underline cursor-pointer"
            >
              DELETE ALL DATA
            </button>
          </div>
        </Card>

        {/* Support */}
        <Card>
          <div className="font-mono font-bold text-white text-sm mb-3">Support</div>
          <div className="space-y-2">
            <a href="#" className="flex items-center justify-between py-2 border-b border-white/5 text-xs font-mono text-muted hover:text-white transition">
              <span>📋 FAQ</span><span>→</span>
            </a>
            <a href="#" className="flex items-center justify-between py-2 border-b border-white/5 text-xs font-mono text-muted hover:text-white transition">
              <span>💬 In-App Chat</span><span>→</span>
            </a>
            <a href="#" className="flex items-center justify-between py-2 text-xs font-mono text-muted hover:text-white transition">
              <span>🐦 Follow on X/Twitter</span><span>→</span>
            </a>
          </div>
        </Card>

        {/* App Info */}
        <div className="text-center pt-4 pb-8">
          <div className="font-mono font-bold text-white/40 text-sm">PureRR v1.0.4</div>
          <div className="text-muted text-[9px] font-mono mt-1">© 2026 PureRR. Built for disciplined traders.</div>
          <Btn variant="ghost" size="sm" className="mt-4" onClick={async () => {
            if (isSupabaseConfigured) await signOut();
            dispatch({ type: "LOGOUT" });
          }}>
            SIGN OUT
          </Btn>
        </div>
      </div>
    </div>
  );
}
