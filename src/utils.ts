// ═══════════════════════════════════════════════════════════
// INSTRUMENT DATA
// ═══════════════════════════════════════════════════════════
export interface ForexPair {
  symbol: string;
  name: string;
  pipSize: number;
  pipValue: number; // per standard lot
}

export interface FuturesContract {
  symbol: string;
  name: string;
  pointValue: number; // $ per point
  tickSize: number;
  tickValue: number;
  margin: number; // approximate
}

export const FOREX_PAIRS: ForexPair[] = [
  { symbol: "EURUSD", name: "EUR/USD", pipSize: 0.0001, pipValue: 10 },
  { symbol: "GBPUSD", name: "GBP/USD", pipSize: 0.0001, pipValue: 10 },
  { symbol: "USDJPY", name: "USD/JPY", pipSize: 0.01, pipValue: 6.62 },
  { symbol: "XAUUSD", name: "Gold", pipSize: 0.01, pipValue: 1 },
  { symbol: "GBPJPY", name: "GBP/JPY", pipSize: 0.01, pipValue: 6.55 },
  { symbol: "AUDUSD", name: "AUD/USD", pipSize: 0.0001, pipValue: 10 },
  { symbol: "USDCAD", name: "USD/CAD", pipSize: 0.0001, pipValue: 7.4 },
  { symbol: "USDCHF", name: "USD/CHF", pipSize: 0.0001, pipValue: 11.1 },
  { symbol: "NZDUSD", name: "NZD/USD", pipSize: 0.0001, pipValue: 10 },
  { symbol: "EURJPY", name: "EUR/JPY", pipSize: 0.01, pipValue: 6.58 },
  { symbol: "EURGBP", name: "EUR/GBP", pipSize: 0.0001, pipValue: 12.6 },
];

export const FUTURES_CONTRACTS: FuturesContract[] = [
  { symbol: "NQ", name: "Nasdaq 100", pointValue: 20, tickSize: 0.25, tickValue: 5, margin: 19800 },
  { symbol: "ES", name: "S&P 500", pointValue: 50, tickSize: 0.25, tickValue: 12.5, margin: 13200 },
  { symbol: "CL", name: "Crude Oil", pointValue: 1000, tickSize: 0.01, tickValue: 10, margin: 6600 },
  { symbol: "GC", name: "Gold", pointValue: 100, tickSize: 0.1, tickValue: 10, margin: 11000 },
  { symbol: "RTY", name: "Russell 2000", pointValue: 50, tickSize: 0.1, tickValue: 5, margin: 8800 },
  { symbol: "YM", name: "Dow Jones", pointValue: 5, tickSize: 1, tickValue: 5, margin: 9900 },
  { symbol: "MNQ", name: "Micro Nasdaq", pointValue: 2, tickSize: 0.25, tickValue: 0.5, margin: 1980 },
  { symbol: "MES", name: "Micro S&P", pointValue: 5, tickSize: 0.25, tickValue: 1.25, margin: 1320 },
];

// ═══════════════════════════════════════════════════════════
// FOREX CALCULATIONS
// ═══════════════════════════════════════════════════════════
export interface ForexResult {
  pipDistance: number;
  targetPips: number;
  lotSize: number;
  dollarRisk: number;
  dollarReward: number;
  rrRatio: number;
  miniLots: number;
  microLots: number;
  units: number;
  valid: boolean;
  message: string;
}

export function calculateForex(
  balance: number,
  riskPct: number,
  entry: number,
  stop: number,
  target: number,
  pair: ForexPair
): ForexResult {
  const dollarRisk = balance * (riskPct / 100);
  const pipDistance = Math.abs(entry - stop) / pair.pipSize;
  const targetPips = Math.abs(target - entry) / pair.pipSize;
  const rrRatio = pipDistance > 0 ? targetPips / pipDistance : 0;

  if (pipDistance === 0) {
    return { pipDistance: 0, targetPips: 0, lotSize: 0, dollarRisk, dollarReward: 0, rrRatio: 0, miniLots: 0, microLots: 0, units: 0, valid: false, message: "Entry and stop cannot be the same." };
  }

  const riskPerPip = pair.pipValue;
  const lotSize = dollarRisk / (pipDistance * riskPerPip);
  const dollarReward = dollarRisk * rrRatio;

  return {
    pipDistance: +pipDistance.toFixed(1),
    targetPips: +targetPips.toFixed(1),
    lotSize: +lotSize.toFixed(2),
    dollarRisk: +dollarRisk.toFixed(2),
    dollarReward: +dollarReward.toFixed(2),
    rrRatio: +rrRatio.toFixed(2),
    miniLots: +(lotSize * 10).toFixed(1),
    microLots: +(lotSize * 100).toFixed(0),
    units: Math.round(lotSize * 100000),
    valid: true,
    message: rrRatio >= 2 ? "✅ SETUP CLEARED" : "❌ BELOW YOUR MINIMUM RR",
  };
}

// ═══════════════════════════════════════════════════════════
// FUTURES CALCULATIONS
// ═══════════════════════════════════════════════════════════
export interface FuturesResult {
  pointsToStop: number;
  pointsToTarget: number;
  contracts: number;
  dollarRisk: number;
  dollarReward: number;
  rrRatio: number;
  marginRequired: number;
  valid: boolean;
  message: string;
}

export function calculateFutures(
  balance: number,
  riskPct: number,
  entry: number,
  stop: number,
  target: number,
  contract: FuturesContract
): FuturesResult {
  const dollarRisk = balance * (riskPct / 100);
  const pointsToStop = Math.abs(entry - stop);
  const pointsToTarget = Math.abs(target - entry);
  const rrRatio = pointsToStop > 0 ? pointsToTarget / pointsToStop : 0;

  if (pointsToStop === 0) {
    return { pointsToStop: 0, pointsToTarget: 0, contracts: 0, dollarRisk, dollarReward: 0, rrRatio: 0, marginRequired: 0, valid: false, message: "Entry and stop cannot be the same." };
  }

  const riskPerContract = pointsToStop * contract.pointValue;
  const contracts = Math.max(1, Math.floor(dollarRisk / riskPerContract));
  const dollarReward = contracts * pointsToTarget * contract.pointValue;
  const marginRequired = contracts * contract.margin;

  return {
    pointsToStop: +pointsToStop.toFixed(2),
    pointsToTarget: +pointsToTarget.toFixed(2),
    contracts,
    dollarRisk: +(contracts * riskPerContract).toFixed(2),
    dollarReward: +dollarReward.toFixed(2),
    rrRatio: +rrRatio.toFixed(2),
    marginRequired,
    valid: true,
    message: rrRatio >= 2 ? "✅ SETUP CLEARED" : "❌ BELOW YOUR MINIMUM RR",
  };
}

// ═══════════════════════════════════════════════════════════
// DISCIPLINE RANK
// ═══════════════════════════════════════════════════════════
export function getRank(score: number): { label: string; color: string; emoji: string } {
  if (score >= 86) return { label: "ELITE", color: "#4D6CFA", emoji: "⚡" };
  if (score >= 71) return { label: "PROFESSIONAL", color: "#7B2FFF", emoji: "🟣" };
  if (score >= 56) return { label: "CONSISTENT", color: "#4D6CFA", emoji: "🔵" };
  if (score >= 41) return { label: "DEVELOPING", color: "#FFB800", emoji: "🟡" };
  return { label: "RETAIL", color: "#FF3D5A", emoji: "🔴" };
}

export function getDisciplineLabel(score: number): { label: string; color: string } {
  if (score >= 81) return { label: "ELITE TRADER ⚡", color: "#4D6CFA" };
  if (score >= 61) return { label: "DISCIPLINED 🔵", color: "#4D6CFA" };
  if (score >= 41) return { label: "DEVELOPING 🟡", color: "#FFB800" };
  return { label: "NEEDS WORK 🔴", color: "#FF3D5A" };
}

// ═══════════════════════════════════════════════════════════
// FORMAT HELPERS
// ═══════════════════════════════════════════════════════════
export function formatCurrency(n: number): string {
  const sign = n >= 0 ? "+" : "";
  return `${sign}$${Math.abs(n).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatNumber(n: number, decimals = 2): string {
  return n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

// ═══════════════════════════════════════════════════════════
// ECONOMIC CALENDAR DATA
// ═══════════════════════════════════════════════════════════
export interface CalendarEvent {
  id: string;
  time: string;
  currency: string;
  event: string;
  impact: "high" | "medium" | "low";
  previous: string;
  forecast: string;
  actual: string | null;
}

export function getCalendarEvents(): CalendarEvent[] {
  const events: CalendarEvent[] = [
    { id: "e1", time: "08:30", currency: "USD", event: "Non-Farm Payrolls", impact: "high", previous: "150K", forecast: "175K", actual: null },
    { id: "e2", time: "08:30", currency: "USD", event: "Unemployment Rate", impact: "high", previous: "3.9%", forecast: "3.8%", actual: null },
    { id: "e3", time: "10:00", currency: "USD", event: "ISM Manufacturing PMI", impact: "high", previous: "50.3", forecast: "50.1", actual: null },
    { id: "e4", time: "02:00", currency: "EUR", event: "German GDP (QoQ)", impact: "medium", previous: "0.2%", forecast: "0.3%", actual: null },
    { id: "e5", time: "04:30", currency: "GBP", event: "Services PMI", impact: "medium", previous: "53.1", forecast: "52.9", actual: null },
    { id: "e6", time: "19:00", currency: "USD", event: "FOMC Rate Decision", impact: "high", previous: "5.50%", forecast: "5.50%", actual: null },
    { id: "e7", time: "23:50", currency: "JPY", event: "GDP (QoQ)", impact: "medium", previous: "0.5%", forecast: "0.4%", actual: null },
    { id: "e8", time: "08:30", currency: "USD", event: "CPI (MoM)", impact: "high", previous: "0.4%", forecast: "0.3%", actual: null },
    { id: "e9", time: "14:00", currency: "USD", event: "Consumer Sentiment", impact: "low", previous: "76.9", forecast: "77.5", actual: null },
    { id: "e10", time: "04:30", currency: "GBP", event: "GDP (MoM)", impact: "medium", previous: "0.1%", forecast: "0.2%", actual: null },
  ];
  return events;
}

// ═══════════════════════════════════════════════════════════
// AI REPORT GENERATOR (mock)
// ═══════════════════════════════════════════════════════════
export interface AIReport {
  disciplineScore: number;
  scoreChange: number;
  readiness: string;
  strengths: string[];
  mistakes: string[];
  patterns: string[];
  nextWeek: string[];
  bottomLine: string;
}

export function generateMockReport(): AIReport {
  return {
    disciplineScore: 72,
    scoreChange: +8,
    readiness: "READY",
    strengths: [
      "Pre-flight compliance: 92% this week. Your checklist discipline is elite.",
      "No revenge trades in 14 days. The Kill-Switch is working.",
      "Average RR held at 1:2.1 — above your 1:2 minimum consistently.",
    ],
    mistakes: [
      "3 trades taken in Asian session — your worst performing window. Stop it.",
      "You moved your stop loss twice on NQ trades. Both times you got stopped out at the original level anyway.",
      "Win rate drops to 34% after 2PM EST. You took 4 trades after 2PM this week.",
    ],
    patterns: [
      "You trade best in the first 2 hours of London session (72% WR).",
      "FVG setups give you your highest average RR at 1:2.4.",
      "Your conviction rating of 5 trades have 68% win rate. Rating of 1-2: only 31%.",
    ],
    nextWeek: [
      "Hard stop at 2PM EST. No trades after. No exceptions.",
      "London session only for the first 3 days. Get your rhythm back.",
      "Minimum conviction of 3 before entering. If you're not sure, you're not ready.",
    ],
    bottomLine: "Your discipline is trending in the right direction, but your session management is costing you money. Stay in your lane. London + New York only. Cut the afternoon trades. You're 12 points from Professional rank. Don't blow it.",
  };
}
