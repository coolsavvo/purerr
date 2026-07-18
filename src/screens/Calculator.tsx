import { useState, useMemo } from "react";
import { useApp, genId } from "../store";
import { Btn, Input, Select, Card, Badge } from "../components/ui";
import { FOREX_PAIRS, FUTURES_CONTRACTS, calculateForex, calculateFutures, type ForexResult, type FuturesResult } from "../utils";

export function Calculator() {
  const { state, dispatch } = useApp();
  const u = state.user!;

  const [mode, setMode] = useState<"forex" | "futures">(
    u.tradingStyle === "forex" ? "forex" : u.tradingStyle === "futures" ? "futures" : "forex"
  );
  const [pair, setPair] = useState("EURUSD");
  const [contract, setContract] = useState("NQ");
  const [balance, setBalance] = useState(u.accountSize);
  const [riskPct, setRiskPct] = useState(u.riskPerTrade);
  const [entry, setEntry] = useState("");
  const [stop, setStop] = useState("");
  const [target, setTarget] = useState("");
  const [direction, setDirection] = useState<"long" | "short">("long");

  const selectedPair = FOREX_PAIRS.find((p) => p.symbol === pair)!;
  const selectedContract = FUTURES_CONTRACTS.find((c) => c.symbol === contract)!;

  const result = useMemo<ForexResult | FuturesResult | null>(() => {
    const e = parseFloat(entry);
    const s = parseFloat(stop);
    const t = parseFloat(target);
    if (isNaN(e) || isNaN(s) || isNaN(t)) return null;
    if (mode === "forex") return calculateForex(balance, riskPct, e, s, t, selectedPair);
    return calculateFutures(balance, riskPct, e, s, t, selectedContract);
  }, [mode, balance, riskPct, entry, stop, target, pair, contract]);

  const rrOk = result ? result.rrRatio >= u.minRR : false;
  const isElite = result ? result.rrRatio >= 3 : false;

  // Check trading hours (simplified)
  const now = new Date();
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const [startH, startM] = u.approvedHours.start.split(":").map(Number);
  const [endH, endM] = u.approvedHours.end.split(":").map(Number);
  const startTime = startH + startM / 60;
  const endTime = endH + endM / 60;
  const inTradingWindow = currentHour >= startTime && currentHour <= endTime;

  const [overrideAccepted, setOverrideAccepted] = useState(false);

  const logTrade = () => {
    if (!result || !result.valid) return;
    const trade = {
      id: genId(),
      timestamp: Date.now(),
      instrument: mode === "forex" ? selectedPair.symbol : selectedContract.symbol,
      direction,
      entry: parseFloat(entry),
      stop: parseFloat(stop),
      target: parseFloat(target),
      exit: null,
      result: null,
      rr: result.rrRatio,
      riskAmount: result.dollarRisk,
      rewardAmount: result.dollarReward,
      pips: mode === "forex" ? (result as ForexResult).pipDistance : (result as FuturesResult).pointsToStop,
      tags: [],
      timeframe: "1H",
      session: "london",
      rulesFollowed: rrOk,
      stopMoved: false,
      earlyExit: false,
      revengeTrade: false,
      fomoTrade: false,
      emotion: "locked_in",
      conviction: 3,
      notes: "",
      isBacktest: false,
    };
    dispatch({ type: "ADD_TRADE", trade });
    setEntry("");
    setStop("");
    setTarget("");
  };

  return (
    <div className="pb-8 relative max-w-4xl mx-auto">
      {/* Header */}
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// LAUNCHPAD</div>
            <div className="font-mono font-bold text-white text-lg">Risk Calculator</div>
          </div>
          <Badge color={rrOk ? "#00FF85" : result ? "#FF3D5A" : "#8A8F9E"}>
            {rrOk ? "✅ CLEARED" : result ? "❌ LOW RR" : "READY"}
          </Badge>
        </div>
      </div>

      <div className="px-6 space-y-4">
        {/* Drawdown Meter */}
        <div className="rounded-[4px] p-3 bg-card border border-white/6">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[9px] font-mono uppercase tracking-wider text-muted">Daily Drawdown</span>
            <span className="font-num text-xs text-muted">$0 of ${(balance * u.maxDailyLoss / 100).toFixed(0)} max</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
            <div className="h-full rounded-full bg-win transition-all" style={{ width: "0%" }} />
          </div>
        </div>

        {/* Outside trading hours warning */}
        {!inTradingWindow && !overrideAccepted && (
          <div className="rounded-[4px] p-3 border border-warn/50 bg-warn/8 fade-in">
            <div className="flex items-center gap-2">
              <span className="text-lg">⚠️</span>
              <div>
                <div className="font-mono font-bold text-warn text-[11px] tracking-wider">OUTSIDE YOUR TRADING WINDOW</div>
                <div className="text-muted text-[10px] font-mono mt-0.5">Your approved hours: {u.approvedHours.start} — {u.approvedHours.end}</div>
              </div>
            </div>
            <button
              onClick={() => setOverrideAccepted(true)}
              className="mt-2 w-full py-2 rounded-[4px] border border-warn/40 bg-warn/10 text-warn text-[10px] font-mono font-bold tracking-wider hover:bg-warn/20 transition cursor-pointer"
            >
              TYPE "OVERRIDE" TO CONTINUE
            </button>
          </div>
        )}

        {/* Mode Toggle */}
        {(u.tradingStyle === "both") && (
          <div className="flex rounded-[4px] overflow-hidden border border-white/8">
            {(["forex", "futures"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2.5 text-[11px] font-mono font-bold tracking-widest uppercase transition cursor-pointer ${
                  mode === m ? "bg-voltage text-white" : "bg-card text-muted hover:text-white"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        )}

        {/* Direction */}
        <div className="flex gap-3">
          {(["long", "short"] as const).map((d) => (
            <button
              key={d}
              onClick={() => setDirection(d)}
              className={`flex-1 py-3 rounded-[4px] text-xs font-mono font-bold tracking-wider border transition cursor-pointer ${
                direction === d
                  ? d === "long"
                    ? "bg-voltage/15 border-voltage/60 text-white"
                    : "bg-loss/15 border-loss/60 text-white"
                  : "bg-card border-white/8 text-muted"
              }`}
            >
              {d === "long" ? "▲ LONG" : "▼ SHORT"}
            </button>
          ))}
        </div>

        {/* Instrument */}
        {mode === "forex" ? (
          <Select
            label="Pair"
            value={pair}
            onChange={setPair}
            options={FOREX_PAIRS.map((p) => ({ value: p.symbol, label: `${p.symbol} — ${p.name}` }))}
          />
        ) : (
          <Select
            label="Contract"
            value={contract}
            onChange={setContract}
            options={FUTURES_CONTRACTS.map((c) => ({ value: c.symbol, label: `${c.symbol} — ${c.name} ($${c.pointValue}/pt)` }))}
          />
        )}

        {/* Inputs */}
        <div className="grid grid-cols-2 gap-3">
          <Input label="Balance" type="number" prefix="$" value={balance} onChange={(e) => setBalance(+e.target.value)} />
          <Input label="Risk %" type="number" value={riskPct} onChange={(e) => setRiskPct(+e.target.value)} />
          <Input label="Entry Price" type="number" placeholder="1.08412" value={entry} onChange={(e) => setEntry(e.target.value)} />
          <Input label="Stop Loss" type="number" placeholder="1.08284" value={stop} onChange={(e) => setStop(e.target.value)} />
          <Input label="Target Price" type="number" placeholder="1.08668" value={target} onChange={(e) => setTarget(e.target.value)} className="col-span-2" />
        </div>

        {/* Results */}
        {result && result.valid && (
          <div className="fade-up">
            {/* Elite Setup Flash */}
            {isElite && (
              <div className="rounded-[4px] p-3 border border-win/50 bg-win/8 mb-3 text-center pulse-glow">
                <span className="font-mono font-bold text-win text-xs tracking-widest">⚡ ELITE SETUP DETECTED — 1:{result.rrRatio.toFixed(1)} RR</span>
              </div>
            )}

            {/* Warning if below min RR */}
            {!rrOk && (
              <div className="rounded-[4px] p-3 border border-loss/50 bg-loss/8 mb-3">
                <span className="font-mono font-bold text-loss text-[11px] tracking-wider">❌ BELOW YOUR MINIMUM RR ({u.minRR}:1). LOW QUALITY SETUP.</span>
              </div>
            )}

            {/* Trade Summary Card */}
            <Card glow={rrOk ? "#00FF85" : "#FF3D5A"}>
              <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-3">Trade Summary</div>
              <div className="space-y-2.5">
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Instrument</span>
                  <span className="text-xs font-mono font-bold text-white">
                    {mode === "forex" ? selectedPair.symbol : selectedContract.symbol}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Direction</span>
                  <span className="text-xs font-mono font-bold" style={{ color: direction === "long" ? "#4D6CFA" : "#FF3D5A" }}>
                    {direction.toUpperCase()} {direction === "long" ? "▲" : "▼"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Entry</span>
                  <span className="text-xs font-mono font-bold text-white">{parseFloat(entry).toFixed(5)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Stop Loss</span>
                  <span className="text-xs font-mono font-bold text-loss">{parseFloat(stop).toFixed(5)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Target</span>
                  <span className="text-xs font-mono font-bold text-win">{parseFloat(target).toFixed(5)}</span>
                </div>

                {mode === "forex" ? (
                  <>
                    <div className="h-px bg-white/5" />
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Pip Distance</span>
                      <span className="text-xs font-mono font-bold text-white">{(result as ForexResult).pipDistance} pips</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Lot Size</span>
                      <span className="text-xs font-mono font-bold text-voltage">{(result as ForexResult).lotSize} lots</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Units</span>
                      <span className="text-xs font-mono font-bold text-white">{(result as ForexResult).units.toLocaleString()}</span>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="h-px bg-white/5" />
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Points to Stop</span>
                      <span className="text-xs font-mono font-bold text-white">{(result as FuturesResult).pointsToStop} pts</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Contracts</span>
                      <span className="text-xs font-mono font-bold text-voltage">{(result as FuturesResult).contracts}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs font-mono text-muted">Margin Req.</span>
                      <span className="text-xs font-mono font-bold text-muted">${(result as FuturesResult).marginRequired.toLocaleString()}</span>
                    </div>
                  </>
                )}

                <div className="h-px bg-white/5" />
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Dollar Risk</span>
                  <span className="text-xs font-mono font-bold text-loss">${result.dollarRisk.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">Dollar Reward</span>
                  <span className="text-xs font-mono font-bold text-win">${result.dollarReward.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-mono text-muted">RR Ratio</span>
                  <span className="text-xs font-mono font-bold" style={{ color: rrOk ? "#00FF85" : "#FF3D5A" }}>
                    1:{result.rrRatio.toFixed(2)} {rrOk ? "✅" : "❌"}
                  </span>
                </div>
              </div>
            </Card>

            {/* Actions */}
            <div className="flex gap-3 mt-3">
              <Btn
                variant={rrOk ? "primary" : "danger"}
                size="lg"
                fullWidth
                glow={rrOk}
                disabled={!rrOk}
                onClick={logTrade}
              >
                {rrOk ? "LOG THIS TRADE →" : "RR TOO LOW"}
              </Btn>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
