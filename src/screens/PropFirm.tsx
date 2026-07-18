import { useState } from "react";
import { useApp, genId } from "../store";
import { Btn, Input, Select, Card, Badge, ProgressBar } from "../components/ui";
import { formatCurrency } from "../utils";

const FIRMS = ["FTMO", "MyFundedFutures", "Topstep", "Apex", "TrueForex", "Custom"];

export function PropFirm() {
  const { state, dispatch } = useApp();
  const [setup, setSetup] = useState(false);
  const [form, setForm] = useState({
    firmName: "FTMO", accountSize: 100000, dailyLossLimit: 5, maxDrawdown: 10,
    profitTarget: 10, duration: 30, accountType: "forex",
  });

  const addChallenge = () => {
    dispatch({
      type: "ADD_CHALLENGE",
      challenge: {
        id: genId(), ...form,
        startDate: new Date().toISOString().split("T")[0],
        currentPnL: 0, dailyLossUsed: 0, daysElapsed: 0,
      },
    });
    setSetup(false);
  };

  if (setup) {
    return (
      <div className="pb-8 relative max-w-2xl mx-auto">
        <div className="px-6 pt-6 space-y-4">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// CHALLENGE SETUP</div>
          <div className="font-mono font-bold text-white text-lg">New Challenge</div>
          <Select label="Firm" value={form.firmName} onChange={(v) => setForm({ ...form, firmName: v })} options={FIRMS.map(f => ({ value: f, label: f }))} />
          <Input label="Account Size" type="number" prefix="$" value={form.accountSize} onChange={(e) => setForm({ ...form, accountSize: +e.target.value })} />
          <Input label="Daily Loss Limit %" type="number" value={form.dailyLossLimit} onChange={(e) => setForm({ ...form, dailyLossLimit: +e.target.value })} />
          <Input label="Max Drawdown %" type="number" value={form.maxDrawdown} onChange={(e) => setForm({ ...form, maxDrawdown: +e.target.value })} />
          <Input label="Profit Target %" type="number" value={form.profitTarget} onChange={(e) => setForm({ ...form, profitTarget: +e.target.value })} />
          <Input label="Duration (days)" type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: +e.target.value })} />
          <Select label="Account Type" value={form.accountType} onChange={(v) => setForm({ ...form, accountType: v })} options={[{ value: "forex", label: "Forex" }, { value: "futures", label: "Futures" }, { value: "both", label: "Both" }]} />
          <div className="flex gap-3">
            <Btn variant="ghost" fullWidth onClick={() => setSetup(false)}>Cancel</Btn>
            <Btn variant="primary" fullWidth glow onClick={addChallenge}>Create Challenge</Btn>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-8 relative max-w-3xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// PROP FIRM TRACKER</div>
            <div className="font-mono font-bold text-white text-lg">Challenges</div>
          </div>
          <Btn variant="primary" size="sm" onClick={() => setSetup(true)}>+ NEW</Btn>
        </div>
      </div>
      <div className="px-6 space-y-4">
        {state.challenges.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-4xl mb-3">🏦</div>
            <div className="font-mono font-bold text-white text-sm">No challenges yet</div>
            <div className="text-muted text-xs mt-1">Track your funded account challenge progress.</div>
            <Btn variant="primary" size="md" className="mt-4" onClick={() => setSetup(true)}>SET UP CHALLENGE</Btn>
          </div>
        ) : (
          state.challenges.map((c) => {
            const profitProgress = Math.min(100, (c.currentPnL / (c.accountSize * c.profitTarget / 100)) * 100);
            const dailyPct = (c.dailyLossUsed / (c.accountSize * c.dailyLossLimit / 100)) * 100;
            const daysLeft = c.duration - c.daysElapsed;
            const dailyNeeded = ((c.accountSize * c.profitTarget / 100) - c.currentPnL) / Math.max(1, daysLeft);
            const avgDaily = c.daysElapsed > 0 ? c.currentPnL / c.daysElapsed : 0;
            const status = profitProgress >= 80 ? "on_track" : profitProgress >= 40 ? "caution" : "danger";

            return (
              <div key={c.id} className="space-y-3">
                <Card>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-mono font-bold text-white text-lg">{c.firmName}</div>
                      <div className="text-muted text-[10px] font-mono">Day {c.daysElapsed} of {c.duration}</div>
                    </div>
                    <Badge color={status === "on_track" ? "#00FF85" : status === "caution" ? "#FFB800" : "#FF3D5A"}>
                      {status === "on_track" ? "🟢 ON TRACK" : status === "caution" ? "🟡 CAUTION" : "🔴 DANGER"}
                    </Badge>
                  </div>

                  {/* Profit Progress */}
                  <div className="mb-4">
                    <ProgressBar value={profitProgress} max={100} color="#4D6CFA" label="Profit Target" sub={`${formatCurrency(c.currentPnL)} / $${(c.accountSize * c.profitTarget / 100).toLocaleString()}`} />
                    <div className="font-num font-bold text-xl text-voltage mt-1">{profitProgress.toFixed(0)}%</div>
                  </div>

                  {/* Daily Loss Buffer */}
                  <div className="mb-4">
                    <ProgressBar value={dailyPct} max={100} color={dailyPct > 75 ? "#FF3D5A" : dailyPct > 50 ? "#FFB800" : "#00FF85"} label="Daily Loss Used" sub={`$${c.dailyLossUsed.toLocaleString()} / $${(c.accountSize * c.dailyLossLimit / 100).toLocaleString()}`} />
                  </div>

                  {/* Days & Pace */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-[4px] p-3 bg-card border border-white/6">
                      <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Days Left</div>
                      <div className="font-num font-bold text-xl text-white mt-1">{daysLeft}</div>
                    </div>
                    <div className="rounded-[4px] p-3 bg-card border border-white/6">
                      <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Need/Day</div>
                      <div className="font-num font-bold text-xl mt-1" style={{ color: avgDaily >= dailyNeeded ? "#00FF85" : "#FFB800" }}>
                        ${dailyNeeded.toFixed(0)}
                      </div>
                    </div>
                  </div>

                  {/* Pace indicator */}
                  <div className="mt-3 rounded-[4px] p-3 border" style={{
                    borderColor: avgDaily >= dailyNeeded ? "#00FF8540" : "#FFB80040",
                    background: avgDaily >= dailyNeeded ? "#00FF8508" : "#FFB80008",
                  }}>
                    <div className="text-xs font-mono text-muted">
                      Current avg: <span className="font-bold text-white">${avgDaily.toFixed(0)}/day</span>
                      {avgDaily >= dailyNeeded
                        ? " — You're ahead of pace! ⚡"
                        : " — Reduce risk. Focus on consistency."}
                    </div>
                  </div>
                </Card>

                {/* Warnings */}
                {dailyPct > 70 && (
                  <div className="rounded-[4px] p-3 border border-warn/50 bg-warn/8">
                    <span className="text-warn text-xs font-mono font-bold">⚠️ You have used {dailyPct.toFixed(0)}% of your daily loss limit. Consider stopping.</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
