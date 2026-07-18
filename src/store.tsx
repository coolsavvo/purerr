import React, { createContext, useContext, useReducer, useEffect, type ReactNode } from "react";
import { onAuthStateChange, getSession, getProfile, getTrades } from "./lib/db";
import { isSupabaseConfigured } from "./lib/supabase";
export { isSupabaseConfigured } from "./lib/supabase";

// ═══════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════
export type AuthScreen = "splash" | "onboarding" | "login" | "signup" | "profile-setup" | "app";
export type MainTab = "dashboard" | "calculator" | "journal" | "performance" | "coach" | "feed" | "settings" | "propfirm" | "calendar" | "achievements" | "integrations" | "accounts";

export interface UserProfile {
  name: string;
  email: string;
  experience: string;
  tradingStyle: "forex" | "futures" | "both";
  accountSize: number;
  riskPerTrade: number;
  maxDailyLoss: number;
  maxTradesPerDay: number;
  maxConsecutiveLosses: number;
  approvedSessions: string[];
  approvedHours: { start: string; end: string };
  minRR: number;
  isPro: boolean;
  createdAt: number;
}

export interface Trade {
  id: string;
  accountId?: string | null; // Which account this trade belongs to
  timestamp: number;
  instrument: string;
  direction: "long" | "short";
  entry: number;
  stop: number;
  target: number;
  exit: number | null;
  result: "win" | "loss" | "breakeven" | null;
  rr: number;
  riskAmount: number;
  rewardAmount: number;
  pips: number;
  tags: string[];
  timeframe: string;
  session: string;
  rulesFollowed: boolean;
  stopMoved: boolean;
  earlyExit: boolean;
  revengeTrade: boolean;
  fomoTrade: boolean;
  emotion: string;
  conviction: number;
  notes: string;
  isBacktest: boolean;
}

// ═══════════════════════════════════════════════════════════
// TRADING ACCOUNT
// ═══════════════════════════════════════════════════════════
export interface TradingAccount {
  id: string;
  name: string;
  type: "live" | "funded" | "demo" | "paper";
  broker: string;
  platform: string;
  startingBalance: number;
  currentBalance: number;
  currency: string;
  maxDailyLoss: number | null;
  maxTotalDrawdown: number | null;
  profitTarget: number | null;
  isActive: boolean;
  color: string; // UI color for charts
  createdAt: number;
}

export interface PropFirmChallenge {
  id: string;
  firmName: string;
  accountSize: number;
  dailyLossLimit: number;
  maxDrawdown: number;
  profitTarget: number;
  duration: number;
  startDate: string;
  accountType: string;
  currentPnL: number;
  dailyLossUsed: number;
  daysElapsed: number;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  unlocked: boolean;
  unlockedAt: number | null;
  progress: number;
  target: number;
}

export interface KillSwitchState {
  isActive: boolean;
  reason: string;
  unlockTime: number | null;
  type: "daily_loss" | "consecutive_losses" | "manual" | null;
}

export interface FeedPost {
  id: string;
  author: string;
  rank: string;
  disciplineScore: number;
  text: string;
  tags: string[];
  reactions: { sharp: number; disciplined: number; elite: number };
  timestamp: number;
  isFounder: boolean;
}

export interface AppState {
  authScreen: AuthScreen;
  onboardingStep: number;
  activeTab: MainTab;
  subScreen: string | null;
  user: UserProfile | null;
  userId: string | null; // Supabase auth user ID
  trades: Trade[];
  accounts: TradingAccount[];
  selectedAccountId: string | null; // null = "All Accounts"
  killSwitch: KillSwitchState;
  challenges: PropFirmChallenge[];
  achievements: Achievement[];
  feedPosts: FeedPost[];
  showPreFlight: boolean;
  preFlightChecks: Record<string, boolean>;
  calculatorResult: any;
  isLoading: boolean; // Loading state for async operations
}

// ═══════════════════════════════════════════════════════════
// INITIAL STATE
// ═══════════════════════════════════════════════════════════
const defaultUser: UserProfile = {
  name: "",
  email: "",
  experience: "intermediate",
  tradingStyle: "both",
  accountSize: 10000,
  riskPerTrade: 1,
  maxDailyLoss: 3,
  maxTradesPerDay: 3,
  maxConsecutiveLosses: 3,
  approvedSessions: ["london", "newyork"],
  approvedHours: { start: "08:00", end: "17:00" },
  minRR: 2,
  isPro: false,
  createdAt: Date.now(),
};

function genDemoTrades(): Trade[] {
  const instruments = ["EURUSD", "GBPUSD", "NQ", "XAUUSD", "ES", "GBPJPY", "USDJPY"];
  const tags = [["FVG","BOS"],["LIQ SWEEP","RETEST"],["ORDER BLOCK","TREND FOLLOW"],["SUPPORT","BREAKOUT"],["CHoCH","RESISTANCE"]];
  const sessions = ["london", "newyork", "asian"];
  const emotions = ["locked_in", "neutral", "excited", "frustrated"];
  const trades: Trade[] = [];
  const now = Date.now();
  for (let i = 0; i < 47; i++) {
    const isWin = Math.random() > 0.42;
    const entry = 1 + Math.random() * 2;
    const stopDist = 0.002 + Math.random() * 0.008;
    const rr = 1 + Math.random() * 2.5;
    const exit = isWin ? entry + stopDist * rr : entry - stopDist;
    const riskAmt = 50 + Math.random() * 150;
    trades.push({
      id: `demo-${i}`,
      timestamp: now - (47 - i) * 86400000 * (0.3 + Math.random() * 0.7),
      instrument: instruments[Math.floor(Math.random() * instruments.length)],
      direction: Math.random() > 0.5 ? "long" : "short",
      entry: +entry.toFixed(5),
      stop: +(entry - stopDist).toFixed(5),
      target: +(entry + stopDist * rr).toFixed(5),
      exit: +exit.toFixed(5),
      result: isWin ? "win" : "loss",
      rr: +rr.toFixed(2),
      riskAmount: +riskAmt.toFixed(2),
      rewardAmount: +(riskAmt * rr).toFixed(2),
      pips: +(stopDist * 10000 * (isWin ? rr : -1)).toFixed(1),
      tags: tags[Math.floor(Math.random() * tags.length)],
      timeframe: ["15M", "1H", "4H", "D"][Math.floor(Math.random() * 4)],
      session: sessions[Math.floor(Math.random() * 3)],
      rulesFollowed: Math.random() > 0.2,
      stopMoved: Math.random() < 0.15,
      earlyExit: Math.random() < 0.2,
      revengeTrade: Math.random() < 0.08,
      fomoTrade: Math.random() < 0.1,
      emotion: emotions[Math.floor(Math.random() * 4)],
      conviction: Math.floor(Math.random() * 5) + 1,
      notes: "",
      isBacktest: i > 40,
    });
  }
  return trades;
}

function genAchievements(): Achievement[] {
  return [
    { id: "rule-master", name: "Rule Master", description: "Followed all rules 10x in a row", icon: "🎯", category: "discipline", unlocked: false, unlockedAt: null, progress: 7, target: 10 },
    { id: "untouchable", name: "Untouchable", description: "No losing days for 1 week", icon: "🔒", category: "discipline", unlocked: false, unlockedAt: null, progress: 3, target: 5 },
    { id: "capital-guardian", name: "Capital Guardian", description: "Used Kill-Switch correctly", icon: "🛡️", category: "discipline", unlocked: true, unlockedAt: Date.now() - 864000000, progress: 1, target: 1 },
    { id: "journal-king", name: "Journal King", description: "Logged 50 trades", icon: "📋", category: "discipline", unlocked: false, unlockedAt: null, progress: 47, target: 50 },
    { id: "streak-machine", name: "Streak Machine", description: "7 consecutive winning trades", icon: "⚡", category: "discipline", unlocked: false, unlockedAt: null, progress: 5, target: 7 },
    { id: "rr-elite", name: "RR Elite", description: "Achieved 1:3+ RR five times", icon: "💎", category: "rr", unlocked: false, unlockedAt: null, progress: 3, target: 5 },
    { id: "triple-threat", name: "Triple Threat", description: "Three 1:3 RR wins in a row", icon: "🚀", category: "rr", unlocked: false, unlockedAt: null, progress: 2, target: 3 },
    { id: "pure-math", name: "Pure Math", description: "Average RR above 1:2 for a month", icon: "📐", category: "rr", unlocked: false, unlockedAt: null, progress: 21, target: 30 },
    { id: "mind-over-market", name: "Mind Over Market", description: "Activated Kill-Switch 3x", icon: "🧠", category: "control", unlocked: true, unlockedAt: Date.now() - 172800000, progress: 3, target: 3 },
    { id: "ice-cold", name: "Ice Cold", description: "Took a loss and stayed disciplined", icon: "❄️", category: "control", unlocked: true, unlockedAt: Date.now() - 604800000, progress: 1, target: 1 },
    { id: "patience", name: "Patience", description: "Passed pre-flight 20 times", icon: "🕐", category: "control", unlocked: false, unlockedAt: null, progress: 14, target: 20 },
    { id: "weekend-warrior", name: "Weekend Warrior", description: "Logged 10 backtest trades", icon: "🎮", category: "discipline", unlocked: false, unlockedAt: null, progress: 4, target: 10 },
  ];
}

const initialState: AppState = {
  authScreen: "splash",
  onboardingStep: 0,
  activeTab: "dashboard",
  subScreen: null,
  user: { ...defaultUser, name: "Trader", email: "trader@purerr.com", isPro: true, createdAt: Date.now() - 30 * 86400000 },
  userId: null,
  trades: genDemoTrades(),
  killSwitch: { isActive: false, reason: "", unlockTime: null, type: null },
  challenges: [{
    id: "c1", firmName: "FTMO", accountSize: 100000, dailyLossLimit: 5, maxDrawdown: 10,
    profitTarget: 10, duration: 30, startDate: new Date(Date.now() - 12 * 86400000).toISOString().split("T")[0],
    accountType: "forex", currentPnL: 4280, dailyLossUsed: 1200, daysElapsed: 12,
  }],
  achievements: genAchievements(),
  feedPosts: [
    { id: "p1", author: "@IronHand_FX", rank: "ELITE", disciplineScore: 94, text: "Passed pre-flight. Waited 3 hours for my FVG setup. 1:2.8 RR. Patience pays.", tags: ["FVG", "NY SESSION"], reactions: { sharp: 24, disciplined: 41, elite: 18 }, timestamp: Date.now() - 3600000, isFounder: false },
    { id: "p2", author: "@QuietQuant", rank: "PROFESSIONAL", disciplineScore: 91, text: "Activated Kill-Switch after 2 losses. Logged off. Went for a walk. Back tomorrow.", tags: ["KILL SWITCH"], reactions: { sharp: 12, disciplined: 67, elite: 8 }, timestamp: Date.now() - 7200000, isFounder: false },
    { id: "p3", author: "@RiskFirst_NQ", rank: "CONSISTENT", disciplineScore: 78, text: "Week 3 complete. Discipline score up from 41 to 78. The data doesn't lie.", tags: ["PROGRESS"], reactions: { sharp: 31, disciplined: 55, elite: 22 }, timestamp: Date.now() - 14400000, isFounder: false },
    { id: "p4", author: "@SimonMagock", rank: "ELITE", disciplineScore: 96, text: "Today I sat through 4 hours of London session without a single valid setup. That IS the edge. Not every day has a trade. — Simon Magock", tags: ["FOUNDER", "LONDON"], reactions: { sharp: 89, disciplined: 124, elite: 67 }, timestamp: Date.now() - 28800000, isFounder: true },
  ],
  showPreFlight: false,
  preFlightChecks: {
    higherTimeframe: false,
    approvedSession: false,
    noNews: false,
    minimumRR: false,
    followingStrategy: false,
  },
  accounts: [
    {
      id: "acc-main",
      name: "Main Account",
      type: "live",
      broker: "IC Markets",
      platform: "MT5",
      startingBalance: 10000,
      currentBalance: 10840,
      currency: "USD",
      maxDailyLoss: 3,
      maxTotalDrawdown: 10,
      profitTarget: null,
      isActive: true,
      color: "#4D6CFA",
      createdAt: Date.now() - 30 * 86400000,
    },
    {
      id: "acc-ftmo",
      name: "FTMO $100K Challenge",
      type: "funded",
      broker: "FTMO",
      platform: "MT4",
      startingBalance: 100000,
      currentBalance: 104280,
      currency: "USD",
      maxDailyLoss: 5,
      maxTotalDrawdown: 10,
      profitTarget: 10,
      isActive: true,
      color: "#7B2FFF",
      createdAt: Date.now() - 12 * 86400000,
    },
  ],
  selectedAccountId: null, // null = "All Accounts"
  calculatorResult: null,
  isLoading: true, // Start in loading state until auth check completes
};

// ═══════════════════════════════════════════════════════════
// REDUCER
// ═══════════════════════════════════════════════════════════
type Action =
  | { type: "SET_AUTH"; screen: AuthScreen }
  | { type: "SET_ONBOARDING"; step: number }
  | { type: "SET_TAB"; tab: MainTab }
  | { type: "SET_SUB"; screen: string | null }
  | { type: "SET_USER"; user: Partial<UserProfile> }
  | { type: "SET_USER_ID"; userId: string | null }
  | { type: "SET_LOADING"; isLoading: boolean }
  | { type: "SET_TRADES"; trades: Trade[] }
  | { type: "ADD_TRADE"; trade: Trade }
  | { type: "UPDATE_TRADE"; id: string; updates: Partial<Trade> }
  | { type: "TOGGLE_KILL_SWITCH"; payload: Partial<KillSwitchState> }
  | { type: "DEACTIVATE_KILL_SWITCH" }
  | { type: "SET_PREFLIGHT"; checks: Record<string, boolean> }
  | { type: "SHOW_PREFLIGHT"; show: boolean }
  | { type: "SET_CALC_RESULT"; result: any }
  | { type: "ADD_CHALLENGE"; challenge: PropFirmChallenge }
  | { type: "UPDATE_CHALLENGE"; id: string; updates: Partial<PropFirmChallenge> }
  | { type: "ADD_FEED_POST"; post: FeedPost }
  | { type: "REACT_POST"; id: string; reaction: "sharp" | "disciplined" | "elite" }
  | { type: "LOGIN"; name: string; email: string; userId?: string }
  | { type: "LOGOUT" }
  | { type: "ADD_ACCOUNT"; account: TradingAccount }
  | { type: "UPDATE_ACCOUNT"; id: string; updates: Partial<TradingAccount> }
  | { type: "DELETE_ACCOUNT"; id: string }
  | { type: "SELECT_ACCOUNT"; accountId: string | null };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "SET_AUTH": return { ...state, authScreen: action.screen };
    case "SET_ONBOARDING": return { ...state, onboardingStep: action.step };
    case "SET_TAB": return { ...state, activeTab: action.tab, subScreen: null };
    case "SET_SUB": return { ...state, subScreen: action.screen };
    case "SET_USER": return { ...state, user: state.user ? { ...state.user, ...action.user } : null };
    case "SET_USER_ID": return { ...state, userId: action.userId };
    case "SET_LOADING": return { ...state, isLoading: action.isLoading };
    case "SET_TRADES": return { ...state, trades: action.trades };
    case "ADD_TRADE": return { ...state, trades: [...state.trades, action.trade] };
    case "UPDATE_TRADE": return { ...state, trades: state.trades.map(t => t.id === action.id ? { ...t, ...action.updates } : t) };
    case "TOGGLE_KILL_SWITCH": return { ...state, killSwitch: { ...state.killSwitch, ...action.payload } };
    case "DEACTIVATE_KILL_SWITCH": return { ...state, killSwitch: { isActive: false, reason: "", unlockTime: null, type: null } };
    case "SET_PREFLIGHT": return { ...state, preFlightChecks: action.checks };
    case "SHOW_PREFLIGHT": return { ...state, showPreFlight: action.show };
    case "SET_CALC_RESULT": return { ...state, calculatorResult: action.result };
    case "ADD_CHALLENGE": return { ...state, challenges: [...state.challenges, action.challenge] };
    case "UPDATE_CHALLENGE": return { ...state, challenges: state.challenges.map(c => c.id === action.id ? { ...c, ...action.updates } : c) };
    case "ADD_FEED_POST": return { ...state, feedPosts: [action.post, ...state.feedPosts] };
    case "REACT_POST": return { ...state, feedPosts: state.feedPosts.map(p => p.id === action.id ? { ...p, reactions: { ...p.reactions, [action.reaction]: p.reactions[action.reaction] + 1 } } : p) };
    case "LOGIN": return { ...state, authScreen: "app", isLoading: false, userId: action.userId || state.userId, user: state.user ? { ...state.user, name: action.name, email: action.email } : null };
    case "LOGOUT": return { ...initialState, authScreen: "login", isLoading: false };
    case "ADD_ACCOUNT": return { ...state, accounts: [...state.accounts, action.account] };
    case "UPDATE_ACCOUNT": return { ...state, accounts: state.accounts.map(a => a.id === action.id ? { ...a, ...action.updates } : a) };
    case "DELETE_ACCOUNT": return { ...state, accounts: state.accounts.filter(a => a.id !== action.id), selectedAccountId: state.selectedAccountId === action.id ? null : state.selectedAccountId };
    case "SELECT_ACCOUNT": return { ...state, selectedAccountId: action.accountId };
    default: return state;
  }
}

// ═══════════════════════════════════════════════════════════
// CONTEXT
// ═══════════════════════════════════════════════════════════
const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<Action>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: ReactNode }) {
  // Always start fresh — ignore stale localStorage on boot
  const [state, dispatch] = useReducer(reducer, initialState);

  // ── Supabase auth listener ─────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured) {
      // Demo mode: skip Supabase, go straight to app with demo data
      dispatch({ type: "SET_LOADING", isLoading: false });
      dispatch({ type: "SET_AUTH", screen: "app" });
      return;
    }

    // Check for existing session on mount
    getSession().then((session) => {
      if (session?.user) {
        const u = session.user;
        dispatch({ type: "SET_USER_ID", userId: u.id });
        dispatch({
          type: "LOGIN",
          name: u.user_metadata?.name || u.email?.split("@")[0] || "Trader",
          email: u.email || "",
          userId: u.id,
        });
        // Load profile and trades from Supabase
        loadUserData(u.id, dispatch);
      } else {
        dispatch({ type: "SET_LOADING", isLoading: false });
      }
    });

    // Listen for auth state changes (login, logout, token refresh)
    const { data: { subscription } } = onAuthStateChange(async (session) => {
      if (session?.user) {
        const u = session.user;
        dispatch({ type: "SET_USER_ID", userId: u.id });
        dispatch({
          type: "LOGIN",
          name: u.user_metadata?.name || u.email?.split("@")[0] || "Trader",
          email: u.email || "",
          userId: u.id,
        });
        await loadUserData(u.id, dispatch);
      } else {
        dispatch({ type: "LOGOUT" });
      }
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // ── Save to localStorage (for offline/demo fallback) ───
  useEffect(() => {
    if (!state.isLoading) {
      const toSave = { ...state };
      try {
        localStorage.setItem("purerr_state", JSON.stringify(toSave));
      } catch {
        // localStorage full — ignore
      }
    }
  }, [state]);

  return React.createElement(AppContext.Provider, { value: { state, dispatch } }, children);
}

// ── Load user profile + trades from Supabase ─────────────
async function loadUserData(userId: string, dispatch: React.Dispatch<Action>) {
  try {
    const [profile, trades] = await Promise.all([
      getProfile(userId),
      getTrades(userId),
    ]);

    if (profile) {
      dispatch({
        type: "SET_USER",
        user: {
          name: profile.name,
          email: profile.email,
          experience: profile.experience,
          tradingStyle: profile.trading_style as "forex" | "futures" | "both",
          accountSize: profile.account_size,
          riskPerTrade: profile.risk_per_trade,
          maxDailyLoss: profile.max_daily_loss,
          maxTradesPerDay: profile.max_trades_per_day,
          maxConsecutiveLosses: profile.max_consecutive_losses,
          approvedSessions: profile.approved_sessions,
          approvedHours: {
            start: profile.approved_hours_start,
            end: profile.approved_hours_end,
          },
          minRR: profile.min_rr,
          isPro: profile.is_pro,
        },
      });
    }

    if (trades.length > 0) {
      const mappedTrades: Trade[] = trades.map((t) => ({
        id: t.id,
        timestamp: new Date(t.timestamp).getTime(),
        instrument: t.instrument,
        direction: t.direction as "long" | "short",
        entry: t.entry,
        stop: t.stop,
        target: t.target,
        exit: t.exit_price,
        result: t.result as "win" | "loss" | "breakeven" | null,
        rr: t.rr,
        riskAmount: t.risk_amount,
        rewardAmount: t.reward_amount,
        pips: t.pips,
        tags: t.tags,
        timeframe: t.timeframe,
        session: t.session,
        rulesFollowed: t.rules_followed,
        stopMoved: t.stop_moved,
        earlyExit: t.early_exit,
        revengeTrade: t.revenge_trade,
        fomoTrade: t.fomo_trade,
        emotion: t.emotion,
        conviction: t.conviction,
        notes: t.notes,
        isBacktest: t.is_backtest,
      }));
      dispatch({ type: "SET_TRADES", trades: mappedTrades });
    }
  } catch (err) {
    console.error("[PureRR] Failed to load user data:", err);
  } finally {
    dispatch({ type: "SET_LOADING", isLoading: false });
  }
}

export function useApp() {
  return useContext(AppContext);
}

// ═══════════════════════════════════════════════════════════
// HELPER HOOKS
// ═══════════════════════════════════════════════════════════
export function useStats() {
  const { state } = useApp();
  const liveTrades = state.trades.filter(t => !t.isBacktest && t.result);
  const recent = liveTrades.slice(-30);
  const wins = recent.filter(t => t.result === "win").length;
  const winRate = recent.length > 0 ? (wins / recent.length) * 100 : 0;
  const avgRR = recent.length > 0 ? recent.reduce((s, t) => s + t.rr, 0) / recent.length : 0;
  const totalPnL = liveTrades.reduce((s, t) => {
    if (t.result === "win") return s + t.rewardAmount;
    if (t.result === "loss") return s - t.riskAmount;
    return s;
  }, 0);

  // Discipline score
  const rulesFollowed = recent.filter(t => t.rulesFollowed).length;
  const noRevenge = recent.filter(t => !t.revengeTrade).length;
  const noFomo = recent.filter(t => !t.fomoTrade).length;
  const noStopMoved = recent.filter(t => !t.stopMoved).length;
  const disciplineScore = recent.length > 0
    ? Math.round(((rulesFollowed + noRevenge + noFomo + noStopMoved) / (recent.length * 4)) * 100)
    : 0;

  // Streak
  let streak = 0;
  let streakType: "win" | "loss" | null = null;
  for (let i = liveTrades.length - 1; i >= 0; i--) {
    if (!streakType) { streakType = liveTrades[i].result as "win" | "loss"; streak = 1; }
    else if (liveTrades[i].result === streakType) streak++;
    else break;
  }

  // Daily P&L
  const today = new Date().toDateString();
  const todayTrades = liveTrades.filter(t => new Date(t.timestamp).toDateString() === today);
  const dailyPnL = todayTrades.reduce((s, t) => {
    if (t.result === "win") return s + t.rewardAmount;
    if (t.result === "loss") return s - t.riskAmount;
    return s;
  }, 0);

  // Consecutive losses
  let consecutiveLosses = 0;
  for (let i = liveTrades.length - 1; i >= 0; i--) {
    if (liveTrades[i].result === "loss") consecutiveLosses++;
    else break;
  }

  return { liveTrades, recent, winRate, avgRR, totalPnL, disciplineScore, streak, streakType, dailyPnL, consecutiveLosses, todayTrades };
}

export function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
