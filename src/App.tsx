import { useState, useRef, useEffect } from "react";
import { AppProvider, useApp, type MainTab } from "./store";
import { useStats } from "./store";
import { getRank } from "./utils";
import { signOut } from "./lib/db";
import { isSupabaseConfigured } from "./lib/supabase";
import { Integrations } from "./screens/Integrations";
import { Accounts } from "./screens/Accounts";
import { SplashScreen, OnboardingScreen, LoginScreen, SignupScreen, ProfileSetupScreen } from "./screens/Auth";
import { Dashboard } from "./screens/Dashboard";
import { Calculator } from "./screens/Calculator";
import { PreFlight, KillSwitchOverlay } from "./screens/PreFlight";
import { Journal } from "./screens/Journal";
import { Performance } from "./screens/Performance";
import { AICoach } from "./screens/AICoach";
import { PropFirm } from "./screens/PropFirm";
import { EconomicCalendar } from "./screens/Calendar";
import { AlphaFeed, Achievements } from "./screens/AlphaFeed";
import { Settings } from "./screens/Settings";

// ═══════════════════════════════════════════════════════════
// LOGO
// ═══════════════════════════════════════════════════════════
function Logo({ size = "sm" }: { size?: "sm" | "md" | "lg" }) {
  const s = size === "lg" ? "w-10 h-10 text-xl" : size === "md" ? "w-8 h-8 text-base" : "w-7 h-7 text-sm";
  return (
    <div className="flex items-center gap-2.5">
      <div className={`relative ${s} rounded-[4px] flex items-center justify-center`}
           style={{ background: "linear-gradient(135deg,#4D6CFA,#7B2FFF)" }}>
        <span className="font-mono text-white font-black">P</span>
        <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-win shadow-[0_0_6px_#00FF85]" />
      </div>
      <span className="font-mono font-bold text-white text-lg tracking-tight">
        Pure<span className="text-voltage">RR</span>
      </span>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SIDEBAR
// ═══════════════════════════════════════════════════════════
interface NavItem {
  id: MainTab | "preflight";
  icon: string;
  label: string;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  { title: "OVERVIEW", items: [
    { id: "dashboard", icon: "📊", label: "Dashboard" },
    { id: "accounts", icon: "🏦", label: "Accounts" },
  ]},
  { title: "TRADING", items: [
    { id: "calculator", icon: "⚡", label: "Calculator" },
    { id: "preflight", icon: "🔒", label: "Pre-Flight" },
    { id: "journal", icon: "📋", label: "Journal" },
  ]},
  { title: "ANALYTICS", items: [
    { id: "performance", icon: "📈", label: "Performance" },
    { id: "coach", icon: "🧠", label: "AI Coach" },
  ]},
  { title: "COMMUNITY", items: [
    { id: "feed", icon: "🏆", label: "Alpha Feed" },
    { id: "achievements", icon: "⚡", label: "Achievements" },
  ]},
  { title: "TOOLS", items: [
    { id: "propfirm", icon: "🏦", label: "Prop Firms" },
    { id: "calendar", icon: "📅", label: "Calendar" },
    { id: "integrations", icon: "📺", label: "TradingView" },
  ]},
];

function Sidebar() {
  const { state, dispatch } = useApp();
  const stats = useStats();
  const rank = getRank(stats.disciplineScore);
  const active = state.activeTab;
  const [collapsed, setCollapsed] = useState(false);

  const goTo = (id: MainTab | "preflight") => {
    if (id === "preflight") {
      dispatch({ type: "SET_TAB", tab: "calculator" });
      dispatch({ type: "SHOW_PREFLIGHT", show: true });
    } else {
      dispatch({ type: "SET_TAB", tab: id });
    }
  };

  return (
    <aside
      className={`fixed left-0 top-16 bottom-0 z-40 bg-obsidian-2 border-r border-white/6 overflow-y-auto transition-all duration-200 flex flex-col ${collapsed ? "w-[60px]" : "w-56"}`}
    >
      {/* Toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-6 w-6 h-6 rounded-full bg-card border border-white/10 flex items-center justify-center text-muted hover:text-white text-[10px] cursor-pointer z-50"
      >
        {collapsed ? "→" : "←"}
      </button>

      {/* Nav Groups */}
      <div className="flex-1 py-4 space-y-5">
        {navGroups.map((g) => (
          <div key={g.title}>
            {!collapsed && (
              <div className="px-4 mb-1.5 text-[8px] font-mono uppercase tracking-[0.2em] text-muted/50">{g.title}</div>
            )}
            {g.items.map((item) => {
              const isActive = active === item.id || (item.id === "preflight" && state.showPreFlight);
              return (
                <button
                  key={item.id}
                  onClick={() => goTo(item.id)}
                  className={`sidebar-link w-full ${isActive ? "active" : ""} ${collapsed ? "justify-center px-0" : ""}`}
                  title={collapsed ? item.label : undefined}
                >
                  <span className="text-base flex-shrink-0">{item.icon}</span>
                  {!collapsed && <span>{item.label}</span>}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom - Settings */}
      <div className="border-t border-white/6 p-3">
        <button
          onClick={() => goTo("settings" as MainTab)}
          className={`sidebar-link w-full ${active === "settings" ? "active" : ""} ${collapsed ? "justify-center px-0" : ""}`}
        >
          <span className="text-base flex-shrink-0">⚙️</span>
          {!collapsed && <span>Settings</span>}
        </button>
      </div>

      {/* Rank Badge */}
      {!collapsed && (
        <div className="p-4 border-t border-white/6">
          <div className="flex items-center gap-2">
            <span className="text-lg">{rank.emoji}</span>
            <div>
              <div className="text-[9px] font-mono uppercase tracking-wider" style={{ color: rank.color }}>{rank.label}</div>
              <div className="text-[9px] font-mono text-muted">Score: {stats.disciplineScore}</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

// ═══════════════════════════════════════════════════════════
// TOP HEADER
// ═══════════════════════════════════════════════════════════
function TopHeader() {
  const { state, dispatch } = useApp();
  const u = state.user!;
  const stats = useStats();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 bg-obsidian/90 backdrop-blur-lg border-b border-white/6 flex items-center px-6">
      {/* Logo */}
      <div className="flex items-center gap-6">
        <Logo />
      </div>

      {/* Center - Status */}
      <div className="flex-1 flex items-center justify-center gap-8">
        <div className="hidden lg:flex items-center gap-6 font-mono text-[10px] uppercase tracking-wider text-muted">
          <span>Balance: <span className="text-white font-num font-bold">${u.accountSize.toLocaleString()}</span></span>
          <span className="text-white/10">|</span>
          <span>Win Rate: <span className="font-num font-bold" style={{ color: stats.winRate > 50 ? "#00FF85" : "#FF3D5A" }}>{stats.winRate.toFixed(0)}%</span></span>
          <span className="text-white/10">|</span>
          <span>P&L: <span className="font-num font-bold" style={{ color: stats.totalPnL >= 0 ? "#00FF85" : "#FF3D5A" }}>{stats.totalPnL >= 0 ? "+" : ""}${stats.totalPnL.toFixed(0)}</span></span>
          <span className="text-white/10">|</span>
          <span>Streak: <span className="font-num font-bold text-white">{stats.streak}{stats.streakType === "win" ? "🔥" : stats.streakType === "loss" ? "❄️" : ""}</span></span>
        </div>
      </div>

      {/* Right - User */}
      <div className="flex items-center gap-4">
        {/* Kill-Switch indicator */}
        {state.killSwitch.isActive && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-[4px] bg-loss/10 border border-loss/40">
            <span className="text-xs">🛑</span>
            <span className="font-mono text-[9px] font-bold text-loss tracking-wider uppercase">Locked</span>
          </div>
        )}

        {/* User dropdown */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex items-center gap-3 pl-3 pr-2 py-1.5 rounded-[4px] hover:bg-white/5 transition cursor-pointer"
          >
            <div className="text-right hidden sm:block">
              <div className="font-mono text-xs font-bold text-white">{u.name}</div>
              <div className="font-mono text-[9px] text-muted">{u.isPro ? "PRO" : "FREE"}</div>
            </div>
            <div className="w-8 h-8 rounded-[4px] flex items-center justify-center font-mono font-black text-sm"
                 style={{ background: "linear-gradient(135deg,#4D6CFA,#7B2FFF)" }}>
              {u.name[0]?.toUpperCase() || "T"}
            </div>
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-12 w-52 bg-obsidian-2 border border-white/8 rounded-[4px] p-2 fade-in shadow-2xl">
              <div className="px-3 py-2 border-b border-white/6 mb-2">
                <div className="font-mono font-bold text-white text-sm">{u.name}</div>
                <div className="text-muted text-[10px] font-mono">{u.email}</div>
              </div>
              {[
                { label: "⚙️ Settings", tab: "settings" as MainTab },
                { label: "🧠 AI Coach", tab: "coach" as MainTab },
                { label: "📅 Calendar", tab: "calendar" as MainTab },
              ].map((item) => (
                <button
                  key={item.tab}
                  onClick={() => { dispatch({ type: "SET_TAB", tab: item.tab }); setMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-[4px] text-xs font-mono text-muted hover:text-white hover:bg-white/5 transition cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <div className="border-t border-white/6 mt-2 pt-2">
                <button
                  onClick={async () => { if (isSupabaseConfigured) await signOut(); dispatch({ type: "LOGOUT" }); setMenuOpen(false); }}
                  className="w-full text-left px-3 py-2 rounded-[4px] text-xs font-mono text-loss hover:bg-loss/10 transition cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

// ═══════════════════════════════════════════════════════════
// MAIN SCREEN ROUTER
// ═══════════════════════════════════════════════════════════
function MainApp() {
  const { state, dispatch } = useApp();

  const renderScreen = () => {
    switch (state.activeTab) {
      case "dashboard": return <Dashboard />;
      case "calculator": return <Calculator />;
      case "journal": return <Journal />;
      case "performance": return <Performance />;
      case "coach": return <AICoach />;
      case "propfirm": return <PropFirm />;
      case "calendar": return <EconomicCalendar />;
      case "feed": return <AlphaFeed />;
      case "achievements": return <Achievements />;
      case "settings": return <Settings />;
      case "integrations": return <Integrations />;
      case "accounts": return <Accounts />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-obsidian">
      {/* Grid background */}
      <div className="fixed inset-0 grid-bg opacity-40 pointer-events-none z-0" />

      <TopHeader />
      <Sidebar />

      {/* Main Content */}
      <main className="relative z-10 pt-16 pl-56 min-h-screen">
        <div className="relative">
          {renderScreen()}
        </div>
      </main>

      {/* Kill-Switch Overlay */}
      <KillSwitchOverlay />

      {/* Pre-Flight Overlay */}
      {state.showPreFlight && (
        <div className="fixed inset-0 z-[80] bg-obsidian/95 backdrop-blur-sm overflow-y-auto">
          <div className="max-w-2xl mx-auto py-8">
            <div className="flex justify-end px-4 mb-4">
              <button
                onClick={() => dispatch({ type: "SHOW_PREFLIGHT", show: false })}
                className="w-10 h-10 rounded-full bg-card border border-white/10 flex items-center justify-center text-white text-lg cursor-pointer hover:bg-white/10 transition"
              >
                ✕
              </button>
            </div>
            <PreFlight />
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// AUTH ROUTER
// ═══════════════════════════════════════════════════════════
function AuthRouter() {
  const { state } = useApp();
  switch (state.authScreen) {
    case "splash": return <SplashScreen />;
    case "onboarding": return <OnboardingScreen />;
    case "login": return <LoginScreen />;
    case "signup": return <SignupScreen />;
    case "profile-setup": return <ProfileSetupScreen />;
    case "app": return <MainApp />;
    default: return <SplashScreen />;
  }
}

// ═══════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════
export default function App() {
  return (
    <AppProvider>
      <AuthRouter />
    </AppProvider>
  );
}
