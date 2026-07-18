import { useState } from "react";
import { useApp, genId, isSupabaseConfigured } from "../store";
import { insertTrade } from "../lib/db";
import { Btn, Input, Card, Badge, ChipGroup } from "../components/ui";
import { timeAgo } from "../utils";

const INSTRUMENTS = [
  "EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "GBPJPY", "AUDUSD", "USDCAD", "USDCHF",
  "NZDUSD", "EURJPY", "EURGBP", "NQ", "ES", "CL", "GC", "RTY", "YM", "MNQ", "MES",
];
const SETUP_TAGS = ["FVG", "BOS", "CHoCH", "LIQ SWEEP", "SUPPORT", "RESISTANCE", "TREND FOLLOW", "BREAKOUT", "RETEST", "ORDER BLOCK"];
const TIMEFRAMES = ["1M", "5M", "15M", "1H", "4H", "D", "W"];
const SESSIONS = [
  { value: "london", label: "🌍 London" },
  { value: "newyork", label: "🗽 New York" },
  { value: "asian", label: "🌏 Asian" },
  { value: "overlap", label: "⚡ Overlap" },
];
const EMOTIONS = [
  { value: "locked_in", label: "🎯", desc: "Locked In" },
  { value: "neutral", label: "😐", desc: "Neutral" },
  { value: "excited", label: "⚡", desc: "Excited" },
  { value: "frustrated", label: "😤", desc: "Frustrated" },
  { value: "anxious", label: "😰", desc: "Anxious" },
  { value: "reckless", label: "💀", desc: "Reckless" },
];

export function Journal() {
  const { state, dispatch } = useApp();
  const [view, setView] = useState<"form" | "list">("form");

  // Form state
  const [instrument, setInstrument] = useState("EURUSD");
  const [direction, setDirection] = useState<"long" | "short">("long");
  const [tags, setTags] = useState<string[]>([]);
  const [entry, setEntry] = useState("");
  const [stop, setStop] = useState("");
  const [target, setTarget] = useState("");
  const [exit, setExit] = useState("");
  const [result, setResult] = useState<"win" | "loss" | "breakeven" | "">("");
  const [timeframe, setTimeframe] = useState("1H");
  const [session, setSession] = useState("london");
  const [rulesFollowed, setRulesFollowed] = useState(true);
  const [stopMoved, setStopMoved] = useState(false);
  const [earlyExit, setEarlyExit] = useState(false);
  const [revengeTrade, setRevengeTrade] = useState(false);
  const [fomoTrade, setFomoTrade] = useState(false);
  const [emotion, setEmotion] = useState("locked_in");
  const [conviction, setConviction] = useState(3);
  const [notes, setNotes] = useState("");
  const [isBacktest, setIsBacktest] = useState(false);
  const [accountId, setAccountId] = useState<string>(state.selectedAccountId || state.accounts[0]?.id || "");
  const [logged, setLogged] = useState(false);

  const resetForm = () => {
    setEntry(""); setStop(""); setTarget(""); setExit(""); setResult("");
    setTags([]); setNotes(""); setEmotion("locked_in"); setConviction(3);
    setRulesFollowed(true); setStopMoved(false); setEarlyExit(false);
    setRevengeTrade(false); setFomoTrade(false); setLogged(false);
  };

  const [saving, setSaving] = useState(false);

  const logTrade = async () => {
    if (!entry || !stop || !target || !result) return;
    const e = parseFloat(entry);
    const s = parseFloat(stop);
    const t = parseFloat(target);
    const riskPips = Math.abs(e - s);
    const rewardPips = Math.abs(t - e);
    const rr = riskPips > 0 ? rewardPips / riskPips : 0;
    const u = state.user!;
    const riskAmt = u.accountSize * (u.riskPerTrade / 100);
    const tradeId = genId();

    const trade = {
      id: tradeId, accountId: accountId || null, timestamp: Date.now(), instrument, direction, entry: e, stop: s, target: t,
      exit: exit ? parseFloat(exit) : null, result: result as "win", rr: +rr.toFixed(2),
      riskAmount: riskAmt, rewardAmount: +(riskAmt * rr).toFixed(2),
      pips: +(result === "win" ? rewardPips : -riskPips).toFixed(1),
      tags, timeframe, session, rulesFollowed, stopMoved, earlyExit, revengeTrade, fomoTrade,
      emotion, conviction, notes, isBacktest,
    };

    // Always update local state immediately
    dispatch({ type: "ADD_TRADE", trade });

    // Save to Supabase if connected
    if (isSupabaseConfigured && state.userId) {
      setSaving(true);
      const { error } = await insertTrade({
        id: tradeId,
        user_id: state.userId,
        timestamp: new Date().toISOString(),
        instrument,
        direction,
        entry: e,
        stop: s,
        target: t,
        exit_price: exit ? parseFloat(exit) : null,
        result: result as string,
        rr: +rr.toFixed(2),
        risk_amount: riskAmt,
        reward_amount: +(riskAmt * rr).toFixed(2),
        pips: +(result === "win" ? rewardPips : -riskPips).toFixed(1),
        tags,
        timeframe,
        session,
        rules_followed: rulesFollowed,
        stop_moved: stopMoved,
        early_exit: earlyExit,
        revenge_trade: revengeTrade,
        fomo_trade: fomoTrade,
        emotion,
        conviction,
        notes,
        is_backtest: isBacktest,
      });

      if (error) {
        console.error("[PureRR] Failed to save trade to Supabase:", error);
      }
      setSaving(false);
    }

    setLogged(true);
    setTimeout(resetForm, 2000);
  };

  const liveTrades = state.trades.filter((t) => !t.isBacktest).reverse();

  return (
    <div className="pb-8 relative max-w-4xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// EXECUTION LOG</div>
            <div className="font-mono font-bold text-white text-lg">Trade Journal</div>
          </div>
          <div className="flex rounded-[4px] overflow-hidden border border-white/8">
            {(["form", "list"] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={`px-4 py-2 text-[10px] font-mono font-bold tracking-wider uppercase transition cursor-pointer ${view === v ? "bg-voltage text-white" : "bg-card text-muted"}`}>
                {v === "form" ? "NEW" : "LOG"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {view === "form" ? (
        <div className="px-6 space-y-5">
          {logged && (
            <div className="rounded-[4px] p-4 border border-win/50 bg-win/8 text-center fade-up">
              <div className="text-3xl mb-1">✅</div>
              <div className="font-mono font-bold text-win text-sm">TRADE LOGGED</div>
              <div className="text-muted text-[10px] font-mono">Your data is growing.</div>
            </div>
          )}

          {/* Account Selector */}
          {state.accounts.length > 0 && (
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Trading Account</label>
              <div className="flex flex-wrap gap-2">
                {state.accounts.map((acc) => (
                  <button
                    key={acc.id}
                    onClick={() => setAccountId(acc.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-[4px] text-[10px] font-mono font-bold tracking-wider border transition cursor-pointer ${
                      accountId === acc.id ? "text-white" : "bg-card border-white/8 text-muted hover:text-white"
                    }`}
                    style={accountId === acc.id ? { background: `${acc.color}18`, borderColor: `${acc.color}50` } : undefined}
                  >
                    <span className="w-2 h-2 rounded-full" style={{ background: acc.color }} />
                    {acc.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Backtest toggle */}
          <button
            onClick={() => setIsBacktest(!isBacktest)}
            className={`w-full flex items-center justify-between p-3 rounded-[4px] border transition cursor-pointer ${isBacktest ? "border-warn/50 bg-warn/8" : "border-white/8 bg-card"}`}
          >
            <span className="text-xs font-mono text-white">Backtest Mode</span>
            <Badge color={isBacktest ? "#FFB800" : "#8A8F9E"}>{isBacktest ? "SIMULATION" : "LIVE"}</Badge>
          </button>

          {/* Instrument */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Instrument</label>
            <div className="flex flex-wrap gap-2">
              {INSTRUMENTS.map((inst) => (
                <button
                  key={inst}
                  onClick={() => setInstrument(inst)}
                  className={`px-3 py-1.5 rounded-[4px] text-[11px] font-mono tracking-wider border transition cursor-pointer ${
                    instrument === inst ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted"
                  }`}
                >
                  {inst}
                </button>
              ))}
            </div>
          </div>

          {/* Direction */}
          <div className="flex gap-3">
            {(["long", "short"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDirection(d)}
                className={`flex-1 py-3 rounded-[4px] text-xs font-mono font-bold tracking-wider border transition cursor-pointer ${
                  direction === d ? (d === "long" ? "bg-voltage/15 border-voltage/60 text-white" : "bg-loss/15 border-loss/60 text-white") : "bg-card border-white/8 text-muted"
                }`}
              >
                {d === "long" ? "▲ LONG" : "▼ SHORT"}
              </button>
            ))}
          </div>

          {/* Setup Tags */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Setup Tags</label>
            <ChipGroup multi options={SETUP_TAGS.map((t) => ({ value: t, label: t }))} selected={tags} onChange={setTags} />
          </div>

          {/* Trade Data */}
          <div className="grid grid-cols-2 gap-3">
            <Input label="Entry Price" type="number" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="1.08412" />
            <Input label="Stop Loss" type="number" value={stop} onChange={(e) => setStop(e.target.value)} placeholder="1.08284" />
            <Input label="Target" type="number" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="1.08668" />
            <Input label="Actual Exit" type="number" value={exit} onChange={(e) => setExit(e.target.value)} placeholder="—" />
          </div>

          {/* Result */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Result</label>
            <div className="grid grid-cols-3 gap-3">
              {([["win", "✅ WIN", "#00FF85"], ["loss", "❌ LOSS", "#FF3D5A"], ["breakeven", "➖ BE", "#8A8F9E"]] as const).map(([v, l, c]) => (
                <button
                  key={v}
                  onClick={() => setResult(v as any)}
                  className={`py-3 rounded-[4px] text-xs font-mono font-bold tracking-wider border transition cursor-pointer ${
                    result === v ? `bg-[${c}15] border-[${c}50] text-white` : "bg-card border-white/8 text-muted"
                  }`}
                  style={result === v ? { background: `${c}18`, borderColor: `${c}50`, color: c } : undefined}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Timeframe & Session */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Timeframe</label>
            <div className="flex gap-2">
              {TIMEFRAMES.map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`flex-1 py-2 rounded-[4px] text-[10px] font-mono font-bold tracking-wider border transition cursor-pointer ${
                    timeframe === tf ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted"
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Session</label>
            <ChipGroup options={SESSIONS} selected={session} onChange={setSession} />
          </div>

          {/* Honesty Section */}
          <Card>
            <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-white mb-3">Be Honest With Yourself</div>
            <div className="space-y-2">
              {[
                { label: "Did you follow ALL your rules?", value: rulesFollowed, setter: setRulesFollowed },
                { label: "Did you move your stop loss?", value: stopMoved, setter: setStopMoved },
                { label: "Did you exit before your target?", value: earlyExit, setter: setEarlyExit },
                { label: "Was this a revenge trade?", value: revengeTrade, setter: setRevengeTrade },
                { label: "Was this a FOMO trade?", value: fomoTrade, setter: setFomoTrade },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <span className="text-xs font-mono text-muted">{item.label}</span>
                  <div className="flex gap-2">
                    {["YES", "NO"].map((v) => {
                      const isYes = v === "YES";
                      const active = isYes ? item.value : !item.value;
                      return (
                        <button
                          key={v}
                          onClick={() => item.setter(isYes)}
                          className={`px-3 py-1 rounded-[3px] text-[10px] font-mono font-bold border transition cursor-pointer ${
                            active
                              ? isYes
                                ? "border-win/50 bg-win/10 text-win"
                                : "border-loss/50 bg-loss/10 text-loss"
                              : "border-white/8 bg-card text-muted"
                          }`}
                        >
                          {v}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Emotional State */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">How Were You Feeling?</label>
            <div className="grid grid-cols-3 gap-2">
              {EMOTIONS.map((e) => (
                <button
                  key={e.value}
                  onClick={() => setEmotion(e.value)}
                  className={`flex flex-col items-center gap-1 py-3 rounded-[4px] border transition cursor-pointer ${
                    emotion === e.value ? "border-voltage/50 bg-voltage/10" : "border-white/8 bg-card"
                  }`}
                >
                  <span className="text-2xl">{e.label}</span>
                  <span className="text-[9px] font-mono text-muted">{e.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Conviction */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Conviction Rating</label>
            <div className="flex gap-2 justify-center">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  onClick={() => setConviction(v)}
                  className="cursor-pointer transition"
                >
                  <div
                    className="w-10 h-14 rounded-[4px] flex items-center justify-center font-mono font-bold text-lg transition-all"
                    style={{
                      background: v <= conviction ? `rgba(77,108,250,${0.15 + v * 0.1})` : "rgba(255,255,255,0.03)",
                      border: `1px solid ${v <= conviction ? "#4D6CFA60" : "rgba(255,255,255,0.06)"}`,
                      color: v <= conviction ? "#fff" : "#8A8F9E",
                      boxShadow: v <= conviction ? "0 0 12px rgba(77,108,250,0.15)" : "none",
                    }}
                  >
                    {v}
                  </div>
                </button>
              ))}
            </div>
            <div className="text-center text-muted text-[10px] font-mono mt-2">
              {conviction <= 2 ? "Low conviction — consider waiting" : conviction >= 4 ? "High conviction — strong setup" : "Medium conviction"}
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="What did you learn from this trade? Be specific. Your AI coach reads this."
              className="w-full bg-card border border-white/8 text-white text-sm font-mono py-2.5 px-3 rounded-[4px] placeholder:text-muted/50 transition-all resize-none h-24"
            />
          </div>

          <Btn variant="primary" size="xl" fullWidth glow loading={saving} onClick={logTrade} disabled={!entry || !stop || !target || !result || saving}>
            {saving ? "SAVING..." : "LOG TRADE"}
          </Btn>
        </div>
      ) : (
        /* Trade List View */
        <div className="px-6 space-y-2">
          {liveTrades.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-4xl mb-3">📋</div>
              <div className="font-mono font-bold text-white text-sm">No trades logged yet</div>
              <div className="text-muted text-xs mt-1">Start by logging your first trade.</div>
            </div>
          ) : (
            liveTrades.map((t) => (
              <Card key={t.id}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-8 h-8 rounded-[4px] flex items-center justify-center text-[11px] font-mono font-bold"
                      style={{
                        background: t.direction === "long" ? "#4D6CFA18" : "#FF3D5A18",
                        color: t.direction === "long" ? "#4D6CFA" : "#FF3D5A",
                      }}
                    >
                      {t.direction === "long" ? "▲" : "▼"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">{t.instrument}</span>
                        <Badge color={t.result === "win" ? "#00FF85" : t.result === "loss" ? "#FF3D5A" : "#8A8F9E"}>
                          {t.result?.toUpperCase()}
                        </Badge>
                        {t.isBacktest && <Badge color="#FFB800">SIM</Badge>}
                      </div>
                      <div className="text-[10px] font-mono text-muted mt-0.5">
                        1:{t.rr} · {t.timeframe} · {t.session} · {timeAgo(t.timestamp)}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-num text-sm font-bold" style={{ color: t.result === "win" ? "#00FF85" : "#FF3D5A" }}>
                      {t.result === "win" ? "+" : "-"}${t.result === "win" ? t.rewardAmount.toFixed(0) : t.riskAmount.toFixed(0)}
                    </div>
                    <div className="text-muted text-[9px] font-mono">{t.tags.slice(0, 2).join(", ")}</div>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
