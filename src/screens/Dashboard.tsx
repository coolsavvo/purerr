import { useApp, useStats, type MainTab } from "../store";
import { StatCard, Card, Badge, CircularProgress, Btn } from "../components/ui";
import { formatCurrency, getDisciplineLabel, getRank } from "../utils";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area } from "recharts";

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-obsidian-2 border border-white/10 rounded px-3 py-2 font-mono text-xs">
      <div className="text-muted">${payload[0]?.value?.toFixed(0)}</div>
    </div>
  );
};

export function Dashboard() {
  const { state, dispatch } = useApp();
  const stats = useStats();
  const u = state.user!;
  const dLabel = getDisciplineLabel(stats.disciplineScore);
  const rank = getRank(stats.disciplineScore);

  // Build equity curve data
  const liveTrades = state.trades.filter((t) => !t.isBacktest && t.result);
  let balance = u.accountSize;
  const eqData = [{ day: 0, value: balance }];
  liveTrades.forEach((t, i) => {
    if (t.result === "win") balance += t.rewardAmount;
    else if (t.result === "loss") balance -= t.riskAmount;
    eqData.push({ day: i + 1, value: +balance.toFixed(0) });
  });

  const dailyMax = u.accountSize * (u.maxDailyLoss / 100);
  const dailyPct = Math.min(100, Math.abs(stats.dailyPnL) / dailyMax * 100);
  const dailyColor = dailyPct < 50 ? "#00FF85" : dailyPct < 75 ? "#FFB800" : "#FF3D5A";

  return (
    <div className="pb-8 relative">
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-muted">WELCOME BACK</div>
            <div className="font-mono font-bold text-white text-lg">{u.name}</div>
          </div>
          <div className="flex items-center gap-2">
            <Badge color={rank.color}>{rank.emoji} {rank.label}</Badge>
            <button
              onClick={() => dispatch({ type: "SET_TAB", tab: "settings" })}
              className="w-9 h-9 rounded-[4px] bg-card border border-white/8 flex items-center justify-center text-muted hover:text-white transition cursor-pointer"
            >
              ⚙
            </button>
          </div>
        </div>
      </div>

      {/* Account Filter */}
      {state.accounts.length > 1 && (
        <div className="px-6 mb-2">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => dispatch({ type: "SELECT_ACCOUNT", accountId: null })}
              className={`flex-shrink-0 px-3 py-1.5 rounded-[4px] text-[9px] font-mono font-bold tracking-wider uppercase border transition cursor-pointer ${
                !state.selectedAccountId ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted"
              }`}
            >
              ALL
            </button>
            {state.accounts.map((acc) => (
              <button
                key={acc.id}
                onClick={() => dispatch({ type: "SELECT_ACCOUNT", accountId: acc.id })}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] text-[9px] font-mono font-bold tracking-wider uppercase border transition cursor-pointer ${
                  state.selectedAccountId === acc.id ? "text-white" : "bg-card border-white/8 text-muted"
                }`}
                style={state.selectedAccountId === acc.id ? { background: `${acc.color}18`, borderColor: `${acc.color}50` } : undefined}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: acc.color }} />
                {acc.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="px-6 space-y-4">
        {/* Kill-Switch Warning */}
        {state.killSwitch.isActive && (
          <div className="rounded-[4px] p-4 border border-loss/50 bg-loss/10 fade-in">
            <div className="flex items-center gap-2">
              <span className="text-xl">🛑</span>
              <div>
                <div className="font-mono font-bold text-loss text-xs tracking-wider">CAPITAL PRESERVATION ACTIVE</div>
                <div className="text-muted text-[10px] font-mono mt-0.5">{state.killSwitch.reason}</div>
              </div>
            </div>
            <Btn variant="danger" size="sm" fullWidth className="mt-3" onClick={() => dispatch({ type: "DEACTIVATE_KILL_SWITCH" })}>
              ACKNOWLEDGED
            </Btn>
          </div>
        )}

        {/* Daily Drawdown Meter */}
        <Card>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted">Daily Drawdown</span>
            <span className="font-num text-xs" style={{ color: stats.dailyPnL >= 0 ? "#00FF85" : dailyColor }}>
              {formatCurrency(stats.dailyPnL)}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${Math.min(100, dailyPct)}%`,
                background: `linear-gradient(90deg, ${dailyColor}, ${dailyColor}80)`,
                boxShadow: dailyPct > 50 ? `0 0 10px ${dailyColor}40` : "none",
              }}
            />
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[9px] font-mono text-muted">0%</span>
            <span className="text-[9px] font-mono text-muted">{u.maxDailyLoss}% MAX</span>
          </div>
        </Card>

        {/* Stat Cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Win Rate" value={`${stats.winRate.toFixed(0)}%`} sub="Last 30 trades" color={stats.winRate > 50 ? "#00FF85" : "#FF3D5A"} />
          <StatCard label="Avg RR" value={`1:${stats.avgRR.toFixed(1)}`} sub={`Target: 1:${u.minRR}+`} color="#4D6CFA" />
          <div className="card p-3.5">
            <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Discipline</div>
            <div className="flex items-center gap-3">
              <CircularProgress value={stats.disciplineScore} size={48} color={dLabel.color}>
                <span className="font-num font-bold text-xs text-white">{stats.disciplineScore}</span>
              </CircularProgress>
              <div>
                <div className="text-[10px] font-mono" style={{ color: dLabel.color }}>{dLabel.label}</div>
                <div className="text-[9px] text-muted font-mono">/ 100</div>
              </div>
            </div>
          </div>
          <div className="card p-3.5">
            <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Streak</div>
            <div className="flex items-baseline gap-1">
              {stats.streakType === "win" && <span className="text-xl">🔥</span>}
              {stats.streakType === "loss" && <span className="text-xl">❄️</span>}
              <span className="font-num font-bold text-2xl" style={{ color: stats.streakType === "win" ? "#00FF85" : stats.streakType === "loss" ? "#FF3D5A" : "#fff" }}>
                {stats.streak}
              </span>
            </div>
            <div className="text-[10px] font-mono text-muted mt-0.5 capitalize">{stats.streakType || "No"} streak</div>
          </div>
        </div>

        {/* Equity + Quick Actions side by side on wide screens */}
        <div className="grid xl:grid-cols-[1fr_280px] gap-4">
          {/* Equity Curve */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted">Equity Curve</div>
                <div className="font-num font-bold text-lg text-white">${balance.toLocaleString()}</div>
              </div>
              <Badge color={stats.totalPnL >= 0 ? "#00FF85" : "#FF3D5A"}>
                {stats.totalPnL >= 0 ? "+" : ""}${stats.totalPnL.toFixed(0)}
              </Badge>
            </div>
            <div className="h-52 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={eqData}>
                  <defs>
                    <linearGradient id="eqGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4D6CFA" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#4D6CFA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" hide />
                  <YAxis hide domain={["auto", "auto"]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" stroke="none" fill="url(#eqGrad)" />
                  <Line type="monotone" dataKey="value" stroke="#4D6CFA" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Quick Actions (stacked on desktop) */}
          <div className="grid grid-cols-2 xl:grid-cols-1 gap-3">
            {[
              { tab: "calculator" as MainTab, icon: "⚡", label: "Calculator", desc: "Position sizing" },
              { tab: "journal" as MainTab, icon: "📋", label: "Log Trade", desc: "Record execution" },
              { tab: "performance" as MainTab, icon: "📈", label: "Analytics", desc: "View stats" },
              { tab: "coach" as MainTab, icon: "🧠", label: "AI Coach", desc: "Get insights" },
            ].map((a) => (
              <button
                key={a.tab}
                onClick={() => dispatch({ type: "SET_TAB", tab: a.tab })}
                className="card p-4 text-left hover:border-voltage/40 transition cursor-pointer flex items-center gap-3"
              >
                <span className="text-xl">{a.icon}</span>
                <div>
                  <div className="text-[10px] font-mono font-bold text-white uppercase tracking-wider">{a.label}</div>
                  <div className="text-[9px] font-mono text-muted">{a.desc}</div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Consecutive Loss Warning */}
        {stats.consecutiveLosses >= u.maxConsecutiveLosses - 1 && stats.consecutiveLosses > 0 && !state.killSwitch.isActive && (
          <div
            className="rounded-[4px] p-4 border cursor-pointer"
            style={{ borderColor: "#FF3D5A80", background: "#FF3D5A10" }}
            onClick={() =>
              dispatch({
                type: "TOGGLE_KILL_SWITCH",
                payload: { isActive: true, reason: `${stats.consecutiveLosses} consecutive losses detected. Take a break.`, type: "consecutive_losses", unlockTime: Date.now() + 3600000 },
              })
            }
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">⚠️</span>
              <div>
                <div className="font-mono font-bold text-loss text-xs tracking-wider">
                  {stats.consecutiveLosses} CONSECUTIVE LOSSES DETECTED
                </div>
                <div className="text-muted text-[10px] font-mono mt-0.5">Tap to activate Kill-Switch protection.</div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Trades */}
        <Card>
          <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-3">Recent Trades</div>
          <div className="space-y-2">
            {liveTrades.slice(-5).reverse().map((t) => {
              const tradeAcc = state.accounts.find((a) => a.id === t.accountId);
              return (
                <div key={t.id} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-[4px] flex items-center justify-center text-[10px] font-mono font-bold"
                         style={{ background: t.direction === "long" ? "#4D6CFA18" : "#FF3D5A18", color: t.direction === "long" ? "#4D6CFA" : "#FF3D5A" }}>
                      {t.direction === "long" ? "▲" : "▼"}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-white">{t.instrument}</span>
                        {tradeAcc && <span className="w-1.5 h-1.5 rounded-full" style={{ background: tradeAcc.color }} title={tradeAcc.name} />}
                      </div>
                      <div className="text-muted text-[9px] font-mono">1:{t.rr}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-num text-xs font-bold" style={{ color: t.result === "win" ? "#00FF85" : "#FF3D5A" }}>
                      {t.result === "win" ? "+" : "-"}${t.result === "win" ? t.rewardAmount.toFixed(0) : t.riskAmount.toFixed(0)}
                    </div>
                    <div className="text-muted text-[9px] font-mono capitalize">{t.result}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </div>
  );
}
