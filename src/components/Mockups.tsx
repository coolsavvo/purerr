import React from "react";

// Generic phone frame
export const PhoneFrame: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => (
  <div
    className={`relative rounded-[2.5rem] p-[10px] bg-gradient-to-b from-[#1a1a28] to-[#0a0a12] shadow-[0_30px_80px_-10px_rgba(0,0,0,0.8)] ${className}`}
    style={{ border: "1px solid rgba(255,255,255,0.08)" }}
  >
    {/* speaker */}
    <div className="absolute left-1/2 -translate-x-1/2 top-[18px] w-24 h-5 rounded-full bg-black z-20 flex items-center justify-center">
      <div className="w-2 h-2 rounded-full bg-[#1a1a28]" />
    </div>
    <div className="rounded-[2rem] overflow-hidden bg-[#0A0A0F] relative" style={{ aspectRatio: "9 / 19.5" }}>
      {children}
    </div>
  </div>
);

const StatusBar: React.FC = () => (
  <div className="flex items-center justify-between px-6 pt-3 pb-2 text-[10px] text-white/70 font-mono">
    <span>9:41</span>
    <span className="flex items-center gap-1">
      <span>•••</span>
      <span>5G</span>
      <span className="w-5 h-2 border border-white/50 rounded-sm relative">
        <span className="absolute inset-0.5 bg-white/70 rounded-[1px]" />
      </span>
    </span>
  </div>
);

const ScreenHeader: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <div className="px-5 pt-4 pb-3">
    <div className="text-[9px] tracking-[0.2em] text-[#4D6CFA] font-mono uppercase">PURERR / {sub || "OS"}</div>
    <div className="text-white text-lg font-bold font-mono mt-1">{title}</div>
  </div>
);

// 1. Launchpad — position calculator
export const LaunchpadMockup: React.FC = () => (
  <PhoneFrame>
    <StatusBar />
    <ScreenHeader title="LAUNCHPAD" sub="CALCULATOR" />

    <div className="px-5 space-y-3">
      {/* Balance row */}
      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
        <div className="text-[9px] text-[#8A8F9E] font-mono uppercase tracking-wider">Account Balance</div>
        <div className="flex items-baseline justify-between mt-1">
          <div className="text-white font-num text-xl font-semibold">$24,580.<span className="text-[#8A8F9E]">12</span></div>
          <div className="text-[#00FF85] text-[10px] font-num">+2.4%</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
          <div className="text-[8px] text-[#8A8F9E] font-mono uppercase">Risk %</div>
          <div className="text-white font-num text-base font-semibold">0.75%</div>
        </div>
        <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
          <div className="text-[8px] text-[#8A8F9E] font-mono uppercase">$ At Risk</div>
          <div className="text-[#FF3D5A] font-num text-base font-semibold">$184.35</div>
        </div>
        <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
          <div className="text-[8px] text-[#8A8F9E] font-mono uppercase">Entry</div>
          <div className="text-white font-num text-base font-semibold">1.08412</div>
        </div>
        <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
          <div className="text-[8px] text-[#8A8F9E] font-mono uppercase">Stop Loss</div>
          <div className="text-white font-num text-base font-semibold">1.08284</div>
        </div>
      </div>

      {/* Result highlight */}
      <div className="rounded-xl p-3 relative overflow-hidden" style={{
        background: "linear-gradient(135deg, rgba(77,108,250,0.18), rgba(123,47,255,0.12))",
        border: "1px solid rgba(77,108,250,0.5)",
      }}>
        <div className="text-[9px] text-[#4D6CFA] font-mono uppercase tracking-wider">Position Size</div>
        <div className="flex items-baseline gap-2 mt-0.5">
          <div className="text-white font-num text-2xl font-bold">1.44</div>
          <div className="text-[#8A8F9E] text-xs font-mono">LOTS</div>
        </div>
        <div className="text-[9px] text-[#8A8F9E] font-mono mt-1">EUR/USD · 12.8 PIPS · 1:2.5 R:R</div>
      </div>

      {/* Action */}
      <button className="w-full rounded-lg py-2.5 font-mono text-[11px] font-bold tracking-wider text-white"
        style={{ background: "linear-gradient(90deg,#4D6CFA,#7B2FFF)" }}>
        ARM TRADE →
      </button>

      <div className="flex items-center justify-between text-[9px] font-mono text-[#8A8F9E] pt-1">
        <span>● PRE-FLIGHT: 5/5 PASSED</span>
        <span className="text-[#00FF85]">SECURE</span>
      </div>
    </div>
  </PhoneFrame>
);

// 2. Playbook / Pre-Flight Lock
export const PlaybookMockup: React.FC = () => {
  const checks = [
    { ok: true, txt: "Higher-timeframe trend aligned" },
    { ok: true, txt: "Entry inside Killzone window" },
    { ok: true, txt: "R:R minimum 1:2 confirmed" },
    { ok: false, txt: "Daily loss limit not breached" },
    { ok: true, txt: "No news event in next 30m" },
  ];
  return (
    <PhoneFrame>
      <StatusBar />
      <ScreenHeader title="PRE-FLIGHT LOCK" sub="PLAYBOOK" />
      <div className="px-5 space-y-2">
        {checks.map((c, i) => (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
            <div
              className="w-6 h-6 rounded-md flex items-center justify-center text-[11px] font-bold font-mono"
              style={{
                background: c.ok ? "rgba(0,255,133,0.15)" : "rgba(255,61,90,0.15)",
                color: c.ok ? "#00FF85" : "#FF3D5A",
                border: `1px solid ${c.ok ? "rgba(0,255,133,0.4)" : "rgba(255,61,90,0.5)"}`,
              }}
            >
              {c.ok ? "✓" : "✕"}
            </div>
            <div className="text-[11px] text-white/85 font-mono leading-tight">{c.txt}</div>
          </div>
        ))}

        <div className="mt-3 rounded-xl border p-3"
             style={{ borderColor: "rgba(255,61,90,0.5)", background: "rgba(255,61,90,0.07)" }}>
          <div className="flex items-center gap-2">
            <div className="text-[#FF3D5A] text-lg">🔒</div>
            <div>
              <div className="text-[#FF3D5A] font-mono font-bold text-xs tracking-wider">CALCULATOR LOCKED</div>
              <div className="text-[10px] text-[#8A8F9E] font-mono">1 rule failed. No override.</div>
            </div>
          </div>
        </div>

        <button className="w-full rounded-lg py-2.5 font-mono text-[11px] font-bold tracking-wider text-white/40 border border-white/10 mt-2">
          ARM TRADE
        </button>
      </div>
    </PhoneFrame>
  );
};

// 3. Kill-Switch
export const KillSwitchMockup: React.FC = () => (
  <PhoneFrame>
    <StatusBar />
    <ScreenHeader title="KILL-SWITCH" sub="DEFENSE" />
    <div className="px-5">
      <div className="rounded-2xl p-4 relative overflow-hidden"
           style={{ background: "linear-gradient(180deg, rgba(255,61,90,0.18), rgba(255,61,90,0.04))",
                    border: "1px solid rgba(255,61,90,0.45)" }}>
        <div className="text-center">
          <div className="text-4xl">☠️</div>
          <div className="text-[#FF3D5A] font-mono font-bold text-sm mt-2 tracking-widest">CAPITAL PRESERVATION</div>
          <div className="text-[10px] text-[#8A8F9E] font-mono mt-1">2 consecutive losses detected</div>
        </div>

        {/* countdown */}
        <div className="mt-4 rounded-lg bg-black/40 border border-white/5 p-3">
          <div className="text-[9px] text-[#8A8F9E] font-mono uppercase text-center">Unlocks in</div>
          <div className="text-center font-num font-bold text-white text-2xl tracking-wider mt-1">
            23<span className="text-[#FF3D5A]">:</span>47<span className="text-[#FF3D5A]">:</span>12
          </div>
          <div className="text-[8px] text-[#8A8F9E] font-mono text-center">HOURS · MIN · SEC</div>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <div className="text-[9px] text-[#8A8F9E] font-mono uppercase tracking-wider">Recent Trades</div>
        {[
          { p: "NQ", v: "-$420", c: "#FF3D5A" },
          { p: "EUR/USD", v: "-$185", c: "#FF3D5A" },
          { p: "GBP/JPY", v: "+$310", c: "#00FF85" },
        ].map((t, i) => (
          <div key={i} className="flex justify-between items-center rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2">
            <div className="text-white font-mono text-[11px]">{t.p}</div>
            <div className="font-num text-[12px] font-semibold" style={{ color: t.c }}>{t.v}</div>
          </div>
        ))}
      </div>
    </div>
  </PhoneFrame>
);

// 4. AI Coach
export const AICoachMockup: React.FC = () => (
  <PhoneFrame>
    <StatusBar />
    <ScreenHeader title="AI COACH" sub="ANALYTICS" />
    <div className="px-5 space-y-3">
      <div className="rounded-xl p-3" style={{
        background: "linear-gradient(135deg, rgba(123,47,255,0.18), rgba(77,108,250,0.1))",
        border: "1px solid rgba(123,47,255,0.4)",
      }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
               style={{ background: "linear-gradient(135deg,#7B2FFF,#4D6CFA)" }}>🧠</div>
          <div className="text-[10px] font-mono text-[#7B2FFF] tracking-wider">DIAGNOSIS · LAST 30 TRADES</div>
        </div>
        <div className="text-white font-mono text-[11px] leading-relaxed mt-2">
          You take <span className="text-[#FF3D5A] font-bold">68%</span> of your losses in the first 90 minutes after market open. Wait until 10:30 EST. Your edge improves <span className="text-[#00FF85] font-bold">+41%</span>.
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {[
          { l: "Win Rate", v: "54%", c: "#FFFFFF" },
          { l: "Avg R", v: "1.8R", c: "#00FF85" },
          { l: "Discipline", v: "78", c: "#4D6CFA" },
        ].map((s, i) => (
          <div key={i} className="rounded-lg border border-white/5 bg-white/[0.02] p-2 text-center">
            <div className="text-[8px] text-[#8A8F9E] font-mono uppercase">{s.l}</div>
            <div className="font-num text-sm font-bold mt-0.5" style={{ color: s.c }}>{s.v}</div>
          </div>
        ))}
      </div>

      {/* equity curve */}
      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-3">
        <div className="text-[9px] text-[#8A8F9E] font-mono uppercase tracking-wider mb-1">Equity · 30D</div>
        <svg viewBox="0 0 200 80" className="w-full h-20">
          <defs>
            <linearGradient id="eqg" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#00FF85" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#00FF85" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0,60 L20,55 L40,58 L60,45 L80,50 L100,38 L120,42 L140,28 L160,32 L180,18 L200,12 L200,80 L0,80 Z" fill="url(#eqg)" />
          <path d="M0,60 L20,55 L40,58 L60,45 L80,50 L100,38 L120,42 L140,28 L160,32 L180,18 L200,12" stroke="#00FF85" strokeWidth="1.5" fill="none" />
        </svg>
      </div>

      <div className="rounded-lg border border-white/5 bg-white/[0.02] p-2.5">
        <div className="text-[9px] text-[#FF3D5A] font-mono uppercase tracking-wider">⚠ Leak Detected</div>
        <div className="text-[10px] text-white/80 font-mono mt-0.5">Oversizing on FOMC days · -$1,240 net</div>
      </div>
    </div>
  </PhoneFrame>
);

// 5. Alpha Feed / Leaderboard
export const AlphaFeedMockup: React.FC = () => {
  const board = [
    { r: 1, h: "@IronHand_FX", s: 94, t: "Forex" },
    { r: 2, h: "@QuietQuant", s: 91, t: "Futures" },
    { r: 3, h: "@RiskFirst_NQ", s: 88, t: "Futures" },
    { r: 4, h: "@YOU", s: 78, t: "Forex", me: true },
    { r: 5, h: "@PipHunter", s: 76, t: "Forex" },
  ];
  return (
    <PhoneFrame>
      <StatusBar />
      <ScreenHeader title="DISCIPLINE BOARD" sub="ALPHA FEED" />
      <div className="px-5 space-y-2">
        <div className="rounded-xl p-3" style={{
          background: "linear-gradient(135deg, rgba(77,108,250,0.16), rgba(0,255,133,0.06))",
          border: "1px solid rgba(77,108,250,0.35)",
        }}>
          <div className="text-[9px] font-mono text-[#4D6CFA] tracking-wider">RANKED BY DISCIPLINE · NOT PROFIT</div>
          <div className="text-white font-mono text-[10px] mt-1 opacity-80">Top 1% never break a rule.</div>
        </div>

        {board.map((p) => (
          <div key={p.r}
               className={`flex items-center gap-3 rounded-lg px-3 py-2 border ${p.me ? "" : "border-white/5 bg-white/[0.02]"}`}
               style={p.me ? { borderColor: "rgba(77,108,250,0.55)", background: "rgba(77,108,250,0.1)" } : undefined}>
            <div className="font-num font-bold text-sm w-5"
                 style={{ color: p.r === 1 ? "#00FF85" : p.r === 2 ? "#4D6CFA" : p.r === 3 ? "#7B2FFF" : "#8A8F9E" }}>
              {p.r}
            </div>
            <div className="flex-1">
              <div className="text-white font-mono text-[11px] font-semibold">{p.h}</div>
              <div className="text-[9px] text-[#8A8F9E] font-mono">{p.t}</div>
            </div>
            <div className="text-right">
              <div className="font-num text-sm font-bold text-white">{p.s}</div>
              <div className="text-[8px] text-[#8A8F9E] font-mono">SCORE</div>
            </div>
          </div>
        ))}
      </div>
    </PhoneFrame>
  );
};
