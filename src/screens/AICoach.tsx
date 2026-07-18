import { useState } from "react";
import { useApp, useStats } from "../store";
import { Btn, Card, Badge, AnimatedNumber } from "../components/ui";
import { generateMockReport, getDisciplineLabel, type AIReport } from "../utils";

export function AICoach() {
  const { state } = useApp();
  const stats = useStats();
  const [report, setReport] = useState<AIReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [view, setView] = useState<"briefing" | "report">("briefing");
  const dLabel = getDisciplineLabel(stats.disciplineScore);

  const generateReport = () => {
    setLoading(true);
    setTimeout(() => {
      setReport(generateMockReport());
      setView("report");
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="pb-8 relative max-w-3xl mx-auto">
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// AI COACH</div>
            <div className="font-mono font-bold text-white text-lg">Performance Coach</div>
          </div>
          <Badge color="#7B2FFF">GPT-4 POWERED</Badge>
        </div>
      </div>

      <div className="px-6 space-y-4">
        {/* Mode Toggle */}
        <div className="flex rounded-[4px] overflow-hidden border border-white/8">
          {([["briefing","DAILY"],["report","WEEKLY"]] as const).map(([v,l]) => (
            <button key={v} onClick={() => setView(v as any)} className={`flex-1 py-2.5 text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer ${view === v ? "bg-electric text-white" : "bg-card text-muted"}`}>
              {l}
            </button>
          ))}
        </div>

        {view === "briefing" ? (
          /* Daily Briefing */
          <div className="fade-up">
            <Card glow="#7B2FFF">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-[4px] flex items-center justify-center" style={{ background: "linear-gradient(135deg,#7B2FFF,#4D6CFA)" }}>
                  <span className="text-sm">☀️</span>
                </div>
                <div>
                  <div className="text-[9px] font-mono uppercase tracking-wider text-electric">Morning Briefing</div>
                  <div className="text-[10px] font-mono text-muted">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</div>
                </div>
              </div>

              <div className="text-white text-sm font-mono leading-relaxed space-y-3">
                <p>Good morning, <span className="font-bold text-voltage">{state.user?.name}</span>.</p>
                <p>
                  Based on your last 14 trades: Your <span className="text-voltage font-bold">London session</span> win rate is <span className="text-win font-bold">68%</span>.
                  The market opens in 45 minutes.
                </p>
                <div className="rounded-[4px] p-3 bg-voltage/8 border border-voltage/30">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-voltage mb-2">Today's Focus</div>
                  <div className="space-y-1 text-xs">
                    <div className="text-muted">→ Max 2 trades</div>
                    <div className="text-muted">→ London session only</div>
                    <div className="text-muted">→ Minimum 1:2 RR</div>
                    <div className="text-muted">→ Follow all 5 pre-flight rules</div>
                  </div>
                </div>
                <p>
                  Your discipline score is <span className="font-bold" style={{ color: dLabel.color }}>{stats.disciplineScore}</span> — trending UP.
                  Don't break the streak.
                </p>
                <p className="text-muted italic">Execute with precision. PureRR.</p>
              </div>
            </Card>

            <Btn variant="purple" size="lg" fullWidth glow loading={loading} onClick={generateReport}>
              {loading ? "ANALYZING YOUR DATA..." : "GENERATE AI WEEKLY REPORT →"}
            </Btn>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              <Card>
                <div className="text-[8px] font-mono uppercase tracking-wider text-muted mb-1">Win Rate</div>
                <div className="font-num font-bold text-lg" style={{ color: stats.winRate > 50 ? "#00FF85" : "#FF3D5A" }}>{stats.winRate.toFixed(0)}%</div>
              </Card>
              <Card>
                <div className="text-[8px] font-mono uppercase tracking-wider text-muted mb-1">Discipline</div>
                <div className="font-num font-bold text-lg" style={{ color: dLabel.color }}>{stats.disciplineScore}</div>
              </Card>
              <Card>
                <div className="text-[8px] font-mono uppercase tracking-wider text-muted mb-1">Avg RR</div>
                <div className="font-num font-bold text-lg text-voltage">1:{stats.avgRR.toFixed(1)}</div>
              </Card>
            </div>
          </div>
        ) : (
          /* Weekly Report */
          <div className="fade-up">
            {!report ? (
              <div className="text-center py-12">
                <div className="text-5xl mb-4">🧠</div>
                <div className="font-mono font-bold text-white text-lg mb-2">No Report Generated</div>
                <div className="text-muted text-sm mb-6">Generate your AI weekly debrief to see your performance analysis.</div>
                <Btn variant="purple" size="lg" glow loading={loading} onClick={generateReport}>
                  {loading ? "ANALYZING YOUR DATA..." : "GENERATE REPORT →"}
                </Btn>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Discipline Score */}
                <Card glow={report.disciplineScore >= 70 ? "#4D6CFA" : "#FFB800"}>
                  <div className="text-center">
                    <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted mb-2">Discipline Score</div>
                    <div className="flex items-center justify-center">
                      <AnimatedNumber value={report.disciplineScore} size="text-6xl" color="#4D6CFA" />
                    </div>
                    <div className="mt-1">
                      <Badge color={report.scoreChange >= 0 ? "#00FF85" : "#FF3D5A"}>
                        {report.scoreChange >= 0 ? "+" : ""}{report.scoreChange} points
                      </Badge>
                    </div>
                    <div className="mt-3 text-[10px] font-mono uppercase tracking-wider">
                      Market Readiness:{" "}
                      <span style={{ color: report.readiness === "ELITE" ? "#4D6CFA" : report.readiness === "READY" ? "#00FF85" : "#FFB800" }}>
                        {report.readiness}
                      </span>
                    </div>
                  </div>
                </Card>

                {/* Strengths */}
                <Card glow="#00FF85">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-win mb-3">✅ Strengths This Week</div>
                  <div className="space-y-2.5">
                    {report.strengths.map((s, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-win text-xs mt-0.5">▸</span>
                        <span className="text-white text-xs font-mono leading-relaxed">{s}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Mistakes */}
                <Card glow="#FF3D5A">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-loss mb-3">❌ Critical Mistakes</div>
                  <div className="space-y-2.5">
                    {report.mistakes.map((m, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-loss text-xs mt-0.5">▸</span>
                        <span className="text-white text-xs font-mono leading-relaxed">{m}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Patterns */}
                <Card glow="#4D6CFA">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-voltage mb-3">📊 Behavioral Patterns</div>
                  <div className="space-y-2.5">
                    {report.patterns.map((p, i) => (
                      <div key={i} className="flex gap-2">
                        <span className="text-voltage text-xs mt-0.5">▸</span>
                        <span className="text-white text-xs font-mono leading-relaxed">{p}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Next Week */}
                <Card glow="#7B2FFF">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-electric mb-3">🎯 Next Week Focus</div>
                  <div className="space-y-2.5">
                    {report.nextWeek.map((n, i) => (
                      <div key={i} className="flex gap-2 items-start">
                        <span className="text-electric font-mono font-bold text-xs">{i + 1}.</span>
                        <span className="text-white text-xs font-mono leading-relaxed">{n}</span>
                      </div>
                    ))}
                  </div>
                </Card>

                {/* Bottom Line */}
                <Card className="border-voltage/40">
                  <div className="text-[9px] font-mono uppercase tracking-wider text-voltage mb-3">⚡ Bottom Line</div>
                  <p className="text-white text-sm font-mono leading-relaxed font-medium italic">"{report.bottomLine}"</p>
                  <div className="text-[9px] font-mono text-muted mt-3">— PureRR AI, Head Performance Analyst</div>
                </Card>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
