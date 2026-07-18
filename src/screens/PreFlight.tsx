import { useState } from "react";
import { useApp } from "../store";
import { Btn, Card, Badge } from "../components/ui";

const checks = [
  { key: "higherTimeframe", label: "Higher timeframe bias is aligned", icon: "📈" },
  { key: "approvedSession", label: "I am in an approved trading session", icon: "🕐" },
  { key: "noNews", label: "No high-impact news in the next 30 minutes", icon: "📰" },
  { key: "minimumRR", label: "This setup has minimum 1:2 RR available", icon: "📐" },
  { key: "followingStrategy", label: "I am following my strategy, not chasing", icon: "🎯" },
];

export function PreFlight() {
  const { state, dispatch } = useApp();
  const allPassed = Object.values(state.preFlightChecks).every(Boolean);
  const passedCount = Object.values(state.preFlightChecks).filter(Boolean).length;

  const toggle = (key: string) => {
    dispatch({
      type: "SET_PREFLIGHT",
      checks: { ...state.preFlightChecks, [key]: !state.preFlightChecks[key] },
    });
  };

  return (
    <div className="pb-8 relative max-w-2xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// PRE-FLIGHT LOCK</div>
        <div className="font-mono font-bold text-white text-lg">Pre-Flight Check</div>
        <div className="text-muted text-xs mt-1">Clear all conditions to unlock your calculator.</div>
      </div>

      <div className="px-6 space-y-4">
        {/* Progress */}
        <div className="rounded-[4px] p-4 bg-card border border-white/6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-mono uppercase tracking-wider text-muted">Progress</span>
            <Badge color={allPassed ? "#00FF85" : "#4D6CFA"}>
              {passedCount}/5 CLEARED
            </Badge>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${(passedCount / 5) * 100}%`,
                background: allPassed
                  ? "linear-gradient(90deg, #00FF85, #4D6CFA)"
                  : "linear-gradient(90deg, #4D6CFA, #7B2FFF)",
                boxShadow: allPassed ? "0 0 12px #00FF8540" : "none",
              }}
            />
          </div>
        </div>

        {/* Checklist */}
        <div className="space-y-3">
          {checks.map((c, i) => {
            const passed = state.preFlightChecks[c.key];
            return (
              <button
                key={c.key}
                onClick={() => toggle(c.key)}
                className={`w-full flex items-center gap-4 p-4 rounded-[4px] border transition-all cursor-pointer text-left ${
                  passed
                    ? "border-win/40 bg-win/8"
                    : "border-white/8 bg-card hover:border-white/15"
                }`}
              >
                <div
                  className="w-8 h-8 rounded-[4px] flex items-center justify-center text-sm font-bold font-mono flex-shrink-0 transition-all"
                  style={{
                    background: passed ? "#00FF8518" : "#FF3D5A18",
                    color: passed ? "#00FF85" : "#FF3D5A",
                    border: `1px solid ${passed ? "#00FF8540" : "#FF3D5A40"}`,
                    boxShadow: passed ? "0 0 12px #00FF8520" : "none",
                  }}
                >
                  {passed ? "✓" : "✕"}
                </div>
                <div className="flex-1">
                  <div className="text-[9px] font-mono text-muted tracking-wider uppercase">Condition {String(i + 1).padStart(2, "0")}</div>
                  <div className={`text-sm font-mono mt-0.5 ${passed ? "text-white" : "text-muted"}`}>{c.label}</div>
                </div>
                <span className="text-lg">{c.icon}</span>
              </button>
            );
          })}
        </div>

        {/* Action */}
        {allPassed ? (
          <div className="fade-up">
            <Btn variant="success" size="xl" fullWidth glow onClick={() => {
              dispatch({ type: "SET_TAB", tab: "calculator" });
            }}>
              ✅ CLEARED FOR EXECUTION — OPEN CALCULATOR
            </Btn>
          </div>
        ) : (
          <div className="rounded-[4px] p-4 border border-loss/30 bg-loss/5 text-center">
            <div className="text-3xl mb-2">🔒</div>
            <div className="font-mono font-bold text-loss text-xs tracking-wider">COMPLETE ALL CONDITIONS FIRST</div>
            <p className="text-muted text-[10px] font-mono mt-2 leading-relaxed">
              Professionals don't skip checklists. Top Gun pilots don't. Surgeons don't. Neither should you.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// KILL SWITCH OVERLAY
// ═══════════════════════════════════════════════════════════
export function KillSwitchOverlay() {
  const { state, dispatch } = useApp();
  const ks = state.killSwitch;
  if (!ks.isActive) return null;

  const remaining = ks.unlockTime ? Math.max(0, ks.unlockTime - Date.now()) : 0;
  const hours = Math.floor(remaining / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-obsidian/95 backdrop-blur-lg fade-in">
      <div className="absolute inset-0 radial-glow opacity-30" />
      <div className="relative px-6 text-center max-w-sm fade-up">
        <div className="text-7xl mb-6 pulse-glow">🛑</div>
        <h2 className="font-mono font-black text-loss text-2xl tracking-wider mb-3">CAPITAL PRESERVATION MODE</h2>

        {ks.type === "daily_loss" && (
          <p className="text-muted text-sm leading-relaxed mb-6">
            You have hit your daily loss limit. Your trading tools are now locked.
            This is not punishment. This is protection.
            Professionals live to trade another day.
          </p>
        )}
        {ks.type === "consecutive_losses" && (
          <p className="text-muted text-sm leading-relaxed mb-6">
            {ks.reason}
            High risk of revenge trading. Take a break.
          </p>
        )}
        {ks.type === "manual" && (
          <p className="text-muted text-sm leading-relaxed mb-6">
            You made the right call. Protecting capital is the job.
            Come back when you're ready.
          </p>
        )}

        {ks.unlockTime && (
          <div className="rounded-[4px] p-4 bg-card border border-white/8 mb-6">
            <div className="text-[9px] font-mono text-muted uppercase tracking-wider mb-2">Unlocks in</div>
            <div className="font-num font-bold text-white text-3xl tracking-wider">
              {String(hours).padStart(2, "0")}
              <span className="text-loss">:</span>
              {String(minutes).padStart(2, "0")}
              <span className="text-loss">:</span>
              {String(seconds).padStart(2, "0")}
            </div>
          </div>
        )}

        <Btn variant="danger" size="lg" fullWidth glow onClick={() => dispatch({ type: "DEACTIVATE_KILL_SWITCH" })}>
          I ACCEPT. SEE YOU TOMORROW.
        </Btn>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MANUAL KILL SWITCH BUTTON (for Dashboard)
// ═══════════════════════════════════════════════════════════
export function ManualKillSwitch() {
  const { state, dispatch } = useApp();
  const [confirming, setConfirming] = useState(false);

  if (state.killSwitch.isActive) return null;

  if (confirming) {
    return (
      <Card className="border-loss/40">
        <div className="text-center mb-4">
          <div className="text-muted text-sm">Are you feeling emotional, frustrated, or unsure right now?</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Btn variant="danger" fullWidth onClick={() => {
            dispatch({
              type: "TOGGLE_KILL_SWITCH",
              payload: { isActive: true, reason: "Manual activation — emotional state", type: "manual", unlockTime: Date.now() + 3600000 },
            });
            setConfirming(false);
          }}>
            YES — LOCK ME OUT
          </Btn>
          <Btn variant="ghost" fullWidth onClick={() => setConfirming(false)}>
            NO — I AM FINE
          </Btn>
        </div>
      </Card>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="w-full rounded-[4px] p-6 border border-loss/40 bg-loss/5 hover:bg-loss/10 transition cursor-pointer group"
    >
      <div className="text-4xl mb-2 pulse-glow">🚨</div>
      <div className="font-mono font-bold text-loss text-sm tracking-wider">ACTIVATE KILL-SWITCH</div>
      <div className="text-muted text-[10px] font-mono mt-1">Lock yourself out voluntarily</div>
    </button>
  );
}


