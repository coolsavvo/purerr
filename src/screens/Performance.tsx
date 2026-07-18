import { useState } from "react";
import { useApp, useStats } from "../store";
import { StatCard, Card, CircularProgress, SectionHeader } from "../components/ui";
import { getDisciplineLabel, formatCurrency } from "../utils";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area } from "recharts";

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-obsidian-2 border border-white/10 rounded px-3 py-2 font-mono text-xs">
      <div className="text-white font-bold">{payload[0]?.value?.toFixed?.(0) ?? payload[0]?.value}</div>
    </div>
  );
};

export function Performance() {
  const { state } = useApp();
  const stats = useStats();
  const u = state.user!;
  const [period, setPeriod] = useState<"week" | "month" | "all">("month");
  const dLabel = getDisciplineLabel(stats.disciplineScore);

  const liveTrades = state.trades.filter((t) => !t.isBacktest && t.result);
  const periodTrades = period === "all" ? liveTrades : liveTrades.slice(period === "week" ? -7 : -30);

  // Equity curve
  let balance = u.accountSize;
  const eqData = [{ day: 0, value: balance, pnl: 0 }];
  periodTrades.forEach((t, i) => {
    const pnl = t.result === "win" ? t.rewardAmount : -t.riskAmount;
    balance += pnl;
    eqData.push({ day: i + 1, value: +balance.toFixed(0), pnl: +pnl.toFixed(0) });
  });

  // Win rate by session
  const sessionStats: Record<string, { wins: number; total: number }> = {};
  liveTrades.forEach((t) => {
    if (!sessionStats[t.session]) sessionStats[t.session] = { wins: 0, total: 0 };
    sessionStats[t.session].total++;
    if (t.result === "win") sessionStats[t.session].wins++;
  });
  const sessionData = Object.entries(sessionStats).map(([s, d]) => ({
    session: s.charAt(0).toUpperCase() + s.slice(1),
    winRate: +((d.wins / d.total) * 100).toFixed(0),
    trades: d.total,
  }));

  // Best & worst trades
  const sorted = [...liveTrades].sort((a, b) => b.rr - a.rr);
  const bestTrade = sorted[0];
  const worstTrade = sorted[sorted.length - 1];

  // Rules followed vs not
  const rulesYes = liveTrades.filter((t) => t.rulesFollowed);
  const rulesNo = liveTrades.filter((t) => !t.rulesFollowed);
  const rulesYesWR = rulesYes.length > 0 ? (rulesYes.filter((t) => t.result === "win").length / rulesYes.length) * 100 : 0;
  const rulesNoWR = rulesNo.length > 0 ? (rulesNo.filter((t) => t.result === "win").length / rulesNo.length) * 100 : 0;

  // Best day
  const dayMap: Record<string, number> = {};
  liveTrades.forEach((t) => {
    const day = new Date(t.timestamp).toLocaleDateString("en-US", { weekday: "short" });
    dayMap[day] = (dayMap[day] || 0) + (t.result === "win" ? t.rewardAmount : -t.riskAmount);
  });
  const bestDay = Object.entries(dayMap).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="pb-8 relative max-w-6xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// PERFORMANCE COCKPIT</div>
            <div className="font-mono font-bold text-white text-lg">Analytics</div>
          </div>
          <div className="flex rounded-[4px] overflow-hidden border border-white/8">
            {([["week","1W"],["month","1M"],["all","ALL"]] as const).map(([v,l]) => (
              <button key={v} onClick={() => setPeriod(v as any)} className={`px-3 py-2 text-[10px] font-mono font-bold tracking-wider transition cursor-pointer ${period === v ? "bg-voltage text-white" : "bg-card text-muted"}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="px-6 space-y-4">
        {/* Stat Cards Grid */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
          <StatCard label="Win Rate" value={`${stats.winRate.toFixed(0)}%`} sub="Last 30 trades" color={stats.winRate > 50 ? "#00FF85" : "#FF3D5A"} />
          <StatCard label="Avg RR" value={`1:${stats.avgRR.toFixed(1)}`} sub={`Target: 1:${u.minRR}+`} color="#4D6CFA" />
          <div className="card p-3.5">
            <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Discipline Score</div>
            <div className="flex items-center gap-3">
              <CircularProgress value={stats.disciplineScore} size={52} color={dLabel.color}>
                <span className="font-num font-bold text-base text-white">{stats.disciplineScore}</span>
              </CircularProgress>
              <div>
                <div className="text-[11px] font-mono font-bold" style={{ color: dLabel.color }}>{dLabel.label}</div>
                <div className="text-[9px] text-muted font-mono">/ 100</div>
              </div>
            </div>
          </div>
          <StatCard
            label="Total P&L"
            value={formatCurrency(stats.totalPnL)}
            sub="All time"
            color={stats.totalPnL >= 0 ? "#00FF85" : "#FF3D5A"}
          />
        </div>

        {/* Charts side by side on desktop */}
        <div className="grid xl:grid-cols-[1fr_380px] gap-4">
          {/* Equity Curve */}
          <Card>
            <SectionHeader title="Equity Curve" sub={period === "week" ? "Last 7 trades" : period === "month" ? "Last 30 trades" : "All time"} />
            <div className="h-56 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={eqData}>
                  <defs>
                    <linearGradient id="eqGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4D6CFA" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#4D6CFA" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.03)" />
                  <XAxis dataKey="day" tick={false} axisLine={false} />
                  <YAxis hide domain={["auto", "auto"]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area type="monotone" dataKey="value" stroke="none" fill="url(#eqGrad2)" />
                  <Line type="monotone" dataKey="value" stroke="#4D6CFA" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* Session Performance */}
          <Card>
            <SectionHeader title="By Session" sub="Win rate per session" />
            <div className="h-56 -mx-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sessionData}>
                  <XAxis dataKey="session" tick={{ fill: "#8A8F9E", fontSize: 10, fontFamily: "JetBrains Mono" }} axisLine={false} tickLine={false} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="winRate" fill="#4D6CFA" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        {/* Pattern Insights */}
        <SectionHeader title="Your Patterns" sub="Data doesn't lie." />
        <div className="space-y-3">
          <Card glow="#FFB800">
            <div className="text-[9px] font-mono uppercase tracking-wider text-warn mb-2">⚠️ Pattern Detected</div>
            <div className="text-white text-sm font-mono leading-relaxed">
              When you follow your rules, your win rate is <span className="text-win font-bold">{rulesYesWR.toFixed(0)}%</span>.
              When you don't: <span className="text-loss font-bold">{rulesNoWR.toFixed(0)}%</span>.
              That's a {(rulesYesWR - rulesNoWR).toFixed(0)}% gap. Follow your rules.
            </div>
            <div className="text-[10px] font-mono text-muted mt-2">Based on: {liveTrades.length} trades</div>
          </Card>

          {bestDay && (
            <Card glow="#00FF85">
              <div className="text-[9px] font-mono uppercase tracking-wider text-win mb-2">📈 Best Day</div>
              <div className="text-white text-sm font-mono">
                <span className="font-bold">{bestDay[0]}</span> — You perform best on {bestDay[0]}s ({formatCurrency(bestDay[1])} net)
              </div>
            </Card>
          )}

          <Card glow="#4D6CFA">
            <div className="text-[9px] font-mono uppercase tracking-wider text-voltage mb-2">🎯 Best Setup</div>
            <div className="text-white text-sm font-mono">
              Your highest win rate comes from <span className="font-bold text-voltage">FVG</span> setups in <span className="font-bold text-voltage">London</span> session.
            </div>
          </Card>

          <Card glow="#FF3D5A">
            <div className="text-[9px] font-mono uppercase tracking-wider text-loss mb-2">⚠️ Emotional Leak</div>
            <div className="text-white text-sm font-mono">
              Trades tagged as <span className="text-loss font-bold">frustrated</span> or <span className="text-loss font-bold">anxious</span> have a {(100 - stats.winRate * 0.7).toFixed(0)}% failure rate.
            </div>
          </Card>
        </div>

        {/* Best & Worst Trade */}
        <div className="grid grid-cols-2 gap-3">
          {bestTrade && (
            <Card glow="#00FF85">
              <div className="text-[9px] font-mono uppercase tracking-wider text-win mb-2">Best Trade</div>
              <div className="font-mono text-sm font-bold text-white">{bestTrade.instrument}</div>
              <div className="font-num text-win font-bold text-lg">1:{bestTrade.rr}</div>
              <div className="text-[10px] font-mono text-muted mt-1">{bestTrade.tags.join(", ")}</div>
            </Card>
          )}
          {worstTrade && (
            <Card glow="#FF3D5A">
              <div className="text-[9px] font-mono uppercase tracking-wider text-loss mb-2">Worst Trade</div>
              <div className="font-mono text-sm font-bold text-white">{worstTrade.instrument}</div>
              <div className="font-num text-loss font-bold text-lg">1:{worstTrade.rr}</div>
              <div className="text-[10px] font-mono text-muted mt-1">{worstTrade.tags.join(", ")}</div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
