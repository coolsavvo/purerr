import { useState } from "react";
import { useApp, genId } from "../store";
import type { TradingAccount } from "../store";
import { Btn, Input, Select, Card, Badge, Modal } from "../components/ui";
import { TradingViewChart } from "../components/TradingViewChart";
import { formatCurrency } from "../utils";

// ═══════════════════════════════════════════════════════════
// ACCOUNT TYPES / CONSTANTS
// ═══════════════════════════════════════════════════════════
const ACCOUNT_TYPES = [
  { value: "live", label: "🔴 Live Account" },
  { value: "funded", label: "🟣 Funded Challenge" },
  { value: "demo", label: "🔵 Demo Account" },
  { value: "paper", label: "⚪ Paper Trading" },
];

const BROKERS = [
  "IC Markets", "OANDA", "FTMO", "Topstep", "Apex", "MyForexFunds",
  "Pepperstone", "XM", "Exness", "Forex.com", "Interactive Brokers",
  "Tradovate", "NinjaTrader", "MetaTrader 4", "MetaTrader 5", "TradingView", "Other",
];

const PLATFORMS = [
  "MetaTrader 4", "MetaTrader 5", "TradingView", "cTrader", "NinjaTrader",
  "Tradovate", "Sierra Chart", "Quantower", "Other",
];

const ACCOUNT_COLORS = ["#4D6CFA", "#7B2FFF", "#00FF85", "#FF3D5A", "#FFB800", "#00D4FF", "#FF6B9D", "#9B59B6"];

const SYMBOL_MAP: Record<string, string> = {
  EURUSD: "FX:EURUSD", GBPUSD: "FX:GBPUSD", USDJPY: "FX:USDJPY",
  XAUUSD: "OANDA:XAUUSD", GBPJPY: "FX:GBPJPY", AUDUSD: "FX:AUDUSD",
  USDCAD: "FX:USDCAD", USDCHF: "FX:USDCHF", NZDUSD: "FX:NZDUSD",
  EURJPY: "FX:EURJPY", EURGBP: "FX:EURGBP",
  NQ: "NASDAQ:NQ", ES: "CME_MINI:ES", CL: "NYMEX:CL",
  GC: "COMEX:GC", RTY: "CME:RTY", YM: "CBOT:YM",
  MNQ: "NASDAQ:MNQ", MES: "CME_MINI:MES",
  BTCUSD: "BITSTAMP:BTCUSD", ETHUSD: "BITSTAMP:ETHUSD",
};

// ═══════════════════════════════════════════════════════════
// ACCOUNTS SCREEN
// ═══════════════════════════════════════════════════════════
export function Accounts() {
  const { state, dispatch } = useApp();
  const [view, setView] = useState<"overview" | "chart" | "add">("overview");
  const [chartSymbol, setChartSymbol] = useState("FX:EURUSD");
  const [chartInterval, setChartInterval] = useState("60");
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<TradingAccount | null>(null);

  const { accounts, selectedAccountId, trades } = state;
  const selectedAccount = accounts.find((a) => a.id === selectedAccountId);

  // ── Filter trades by selected account ────────────────
  const filteredTrades = selectedAccountId
    ? trades.filter((t) => t.accountId === selectedAccountId)
    : trades;

  const liveTrades = filteredTrades.filter((t) => !t.isBacktest && t.result);
  const wins = liveTrades.filter((t) => t.result === "win").length;
  const winRate = liveTrades.length > 0 ? (wins / liveTrades.length) * 100 : 0;
  const totalPnL = liveTrades.reduce((s, t) => {
    if (t.result === "win") return s + t.rewardAmount;
    if (t.result === "loss") return s - t.riskAmount;
    return s;
  }, 0);

  // ── Per-account stats ─────────────────────────────────
  const getAccountStats = (accId: string) => {
    const accTrades = trades.filter((t) => t.accountId === accId && !t.isBacktest && t.result);
    const accWins = accTrades.filter((t) => t.result === "win").length;
    const accWinRate = accTrades.length > 0 ? (accWins / accTrades.length) * 100 : 0;
    const accPnL = accTrades.reduce((s, t) => {
      if (t.result === "win") return s + t.rewardAmount;
      if (t.result === "loss") return s - t.riskAmount;
      return s;
    }, 0);
    return { trades: accTrades.length, winRate: accWinRate, pnl: accPnL };
  };

  return (
    <div className="pb-8 relative">
      {/* Header */}
      <div className="px-6 pt-6 pb-3">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono uppercase tracking-[0.2em] text-muted">// ACCOUNTS</div>
            <div className="font-mono font-bold text-white text-lg">My Trading Accounts</div>
          </div>
          <div className="flex items-center gap-3">
            <Btn variant="primary" size="sm" onClick={() => setShowAddModal(true)}>
              + ADD ACCOUNT
            </Btn>
          </div>
        </div>
      </div>

      {/* Account Selector Bar */}
      <div className="px-6 mb-4">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => dispatch({ type: "SELECT_ACCOUNT", accountId: null })}
            className={`flex-shrink-0 px-4 py-2 rounded-[4px] text-[10px] font-mono font-bold tracking-wider uppercase border transition cursor-pointer ${
              !selectedAccountId ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted hover:text-white"
            }`}
          >
            ALL ACCOUNTS
          </button>
          {accounts.map((acc) => (
            <button
              key={acc.id}
              onClick={() => dispatch({ type: "SELECT_ACCOUNT", accountId: acc.id })}
              className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-[4px] text-[10px] font-mono font-bold tracking-wider uppercase border transition cursor-pointer ${
                selectedAccountId === acc.id ? "text-white" : "bg-card border-white/8 text-muted hover:text-white"
              }`}
              style={
                selectedAccountId === acc.id
                  ? { background: `${acc.color}18`, borderColor: `${acc.color}60` }
                  : undefined
              }
            >
              <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: acc.color }} />
              {acc.name}
            </button>
          ))}
        </div>
      </div>

      {/* View Tabs */}
      <div className="px-6 mb-4">
        <div className="flex rounded-[4px] overflow-hidden border border-white/8 w-fit">
          {([["overview", "📊 OVERVIEW"], ["chart", "📈 LIVE CHART"]] as const).map(([v, l]) => (
            <button
              key={v}
              onClick={() => setView(v as any)}
              className={`px-5 py-2 text-[10px] font-mono font-bold tracking-widest uppercase transition cursor-pointer ${view === v ? "bg-voltage text-white" : "bg-card text-muted hover:text-white"}`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>

      <div className="px-6 space-y-4">
        {/* ── OVERVIEW ──────────────────────────────────── */}
        {view === "overview" && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Card>
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted mb-1">Total Accounts</div>
                <div className="font-num font-bold text-2xl text-white">{accounts.length}</div>
                <div className="text-[10px] font-mono text-muted mt-0.5">{accounts.filter((a) => a.isActive).length} active</div>
              </Card>
              <Card>
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted mb-1">Win Rate</div>
                <div className="font-num font-bold text-2xl" style={{ color: winRate > 50 ? "#00FF85" : "#FF3D5A" }}>
                  {winRate.toFixed(1)}%
                </div>
                <div className="text-[10px] font-mono text-muted mt-0.5">{liveTrades.length} trades</div>
              </Card>
              <Card>
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted mb-1">Total P&L</div>
                <div className="font-num font-bold text-2xl" style={{ color: totalPnL >= 0 ? "#00FF85" : "#FF3D5A" }}>
                  {formatCurrency(totalPnL)}
                </div>
              </Card>
              <Card>
                <div className="text-[9px] font-mono uppercase tracking-wider text-muted mb-1">Total Balance</div>
                <div className="font-num font-bold text-2xl text-white">
                  ${accounts.reduce((s, a) => s + a.currentBalance, 0).toLocaleString()}
                </div>
              </Card>
            </div>

            {/* Account Cards */}
            <div className="space-y-3">
              {accounts.map((acc) => {
                const stats = getAccountStats(acc.id);
                const pnlPct = acc.startingBalance > 0 ? ((acc.currentBalance - acc.startingBalance) / acc.startingBalance) * 100 : 0;
                const dailyLossUsed = acc.maxDailyLoss ? Math.abs(Math.min(0, pnlPct)) : 0;

                return (
                  <Card key={acc.id} className="hover:border-white/10 transition">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-[4px] flex items-center justify-center" style={{ background: `${acc.color}20`, border: `1px solid ${acc.color}40` }}>
                          <span className="text-lg">
                            {acc.type === "live" ? "🔴" : acc.type === "funded" ? "🟣" : acc.type === "demo" ? "🔵" : "⚪"}
                          </span>
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-white text-sm">{acc.name}</span>
                            <Badge color={acc.isActive ? "#00FF85" : "#8A8F9E"}>
                              {acc.isActive ? "ACTIVE" : "INACTIVE"}
                            </Badge>
                          </div>
                          <div className="text-[10px] font-mono text-muted mt-0.5">
                            {acc.broker} · {acc.platform} · {acc.type.toUpperCase()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Btn variant="ghost" size="sm" onClick={() => setEditingAccount(acc)}>EDIT</Btn>
                        <Btn variant="ghost" size="sm" onClick={() => {
                          const sym = Object.entries(SYMBOL_MAP).find(([k]) => acc.name.includes(k));
                          if (sym) setChartSymbol(sym[1]);
                          setView("chart");
                        }}>CHART</Btn>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
                      <div>
                        <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Balance</div>
                        <div className="font-num font-bold text-white text-lg">${acc.currentBalance.toLocaleString()}</div>
                        <div className="font-num text-[10px]" style={{ color: pnlPct >= 0 ? "#00FF85" : "#FF3D5A" }}>
                          {pnlPct >= 0 ? "+" : ""}{pnlPct.toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Win Rate</div>
                        <div className="font-num font-bold text-lg" style={{ color: stats.winRate > 50 ? "#00FF85" : "#FF3D5A" }}>
                          {stats.winRate.toFixed(1)}%
                        </div>
                        <div className="text-[10px] font-mono text-muted">{stats.trades} trades</div>
                      </div>
                      <div>
                        <div className="text-[8px] font-mono uppercase tracking-wider text-muted">P&L</div>
                        <div className="font-num font-bold text-lg" style={{ color: stats.pnl >= 0 ? "#00FF85" : "#FF3D5A" }}>
                          {formatCurrency(stats.pnl)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[8px] font-mono uppercase tracking-wider text-muted">Starting</div>
                        <div className="font-num font-bold text-white text-lg">${acc.startingBalance.toLocaleString()}</div>
                        <div className="text-[10px] font-mono text-muted">{acc.currency}</div>
                      </div>
                    </div>

                    {/* Funded account progress bars */}
                    {acc.type === "funded" && acc.profitTarget && (
                      <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
                        <div>
                          <div className="flex justify-between text-[9px] font-mono text-muted mb-1">
                            <span>Profit Target</span>
                            <span>${acc.currentBalance.toLocaleString()} / ${(acc.startingBalance * (1 + acc.profitTarget / 100)).toLocaleString()}</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                            <div className="h-full rounded-full bg-voltage transition-all" style={{ width: `${Math.min(100, (pnlPct / acc.profitTarget) * 100)}%` }} />
                          </div>
                        </div>
                        {acc.maxDailyLoss && (
                          <div>
                            <div className="flex justify-between text-[9px] font-mono text-muted mb-1">
                              <span>Daily Loss Used</span>
                              <span>{dailyLossUsed.toFixed(1)}% / {acc.maxDailyLoss}%</span>
                            </div>
                            <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
                              <div className="h-full rounded-full transition-all" style={{ width: `${Math.min(100, (dailyLossUsed / acc.maxDailyLoss) * 100)}%`, background: dailyLossUsed > acc.maxDailyLoss * 0.7 ? "#FF3D5A" : dailyLossUsed > acc.maxDailyLoss * 0.4 ? "#FFB800" : "#00FF85" }} />
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>
          </>
        )}

        {/* ── LIVE CHART ────────────────────────────────── */}
        {view === "chart" && (
          <div className="space-y-4">
            {/* Symbol Selector */}
            <Card>
              <div className="flex items-center gap-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-muted">Symbol:</span>
                  <select
                    value={chartSymbol}
                    onChange={(e) => setChartSymbol(e.target.value)}
                    className="bg-card border border-white/8 text-white text-xs font-mono py-1.5 px-3 rounded-[4px] appearance-none cursor-pointer"
                  >
                    <optgroup label="Forex Majors">
                      <option value="FX:EURUSD">EUR/USD</option>
                      <option value="FX:GBPUSD">GBP/USD</option>
                      <option value="FX:USDJPY">USD/JPY</option>
                      <option value="FX:AUDUSD">AUD/USD</option>
                      <option value="FX:USDCAD">USD/CAD</option>
                      <option value="FX:USDCHF">USD/CHF</option>
                      <option value="FX:NZDUSD">NZD/USD</option>
                    </optgroup>
                    <optgroup label="Forex Crosses">
                      <option value="FX:GBPJPY">GBP/JPY</option>
                      <option value="FX:EURJPY">EUR/JPY</option>
                      <option value="FX:EURGBP">EUR/GBP</option>
                    </optgroup>
                    <optgroup label="Metals">
                      <option value="OANDA:XAUUSD">XAU/USD (Gold)</option>
                      <option value="OANDA:XAGUSD">XAG/USD (Silver)</option>
                    </optgroup>
                    <optgroup label="Futures">
                      <option value="NASDAQ:NQ">NQ (Nasdaq)</option>
                      <option value="CME_MINI:ES">ES (S&P 500)</option>
                      <option value="NYMEX:CL">CL (Crude Oil)</option>
                      <option value="COMEX:GC">GC (Gold Futures)</option>
                      <option value="CME:RTY">RTY (Russell)</option>
                      <option value="CBOT:YM">YM (Dow Jones)</option>
                    </optgroup>
                    <optgroup label="Crypto">
                      <option value="BITSTAMP:BTCUSD">BTC/USD</option>
                      <option value="BITSTAMP:ETHUSD">ETH/USD</option>
                    </optgroup>
                  </select>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[9px] font-mono uppercase tracking-wider text-muted">Timeframe:</span>
                  <div className="flex gap-1">
                    {["1", "5", "15", "60", "240", "D", "W"].map((tf) => (
                      <button
                        key={tf}
                        onClick={() => setChartInterval(tf)}
                        className={`px-2.5 py-1 rounded-[3px] text-[10px] font-mono font-bold border transition cursor-pointer ${
                          chartInterval === tf ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted hover:text-white"
                        }`}
                      >
                        {tf === "D" ? "1D" : tf === "W" ? "1W" : tf === "60" ? "1H" : tf === "240" ? "4H" : `${tf}m`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            {/* Quick Symbol Buttons */}
            <div className="flex flex-wrap gap-2">
              {[
                { sym: "FX:EURUSD", label: "EUR/USD" },
                { sym: "FX:GBPUSD", label: "GBP/USD" },
                { sym: "OANDA:XAUUSD", label: "Gold" },
                { sym: "NASDAQ:NQ", label: "NQ" },
                { sym: "CME_MINI:ES", label: "ES" },
                { sym: "BITSTAMP:BTCUSD", label: "BTC" },
              ].map((s) => (
                <button
                  key={s.sym}
                  onClick={() => setChartSymbol(s.sym)}
                  className={`px-3 py-1.5 rounded-[4px] text-[10px] font-mono font-bold tracking-wider border transition cursor-pointer ${
                    chartSymbol === s.sym ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Chart */}
            <div className="rounded-[4px] overflow-hidden border border-white/6" style={{ height: "600px" }}>
              <TradingViewChart
                symbol={chartSymbol}
                interval={chartInterval}
                theme="dark"
                height={600}
                autosize
              />
            </div>

            {/* Active Account Info */}
            {selectedAccount && (
              <Card>
                <div className="flex items-center gap-3">
                  <span className="w-3 h-3 rounded-full" style={{ background: selectedAccount.color }} />
                  <div>
                    <div className="font-mono font-bold text-white text-sm">Trading on: {selectedAccount.name}</div>
                    <div className="text-muted text-[10px] font-mono">
                      Balance: ${selectedAccount.currentBalance.toLocaleString()} ·
                      Win Rate: {getAccountStats(selectedAccount.id).winRate.toFixed(1)}% ·
                      {getAccountStats(selectedAccount.id).trades} trades
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* ── ADD / EDIT ACCOUNT MODAL ────────────────────── */}
      <AddAccountModal
        open={showAddModal || !!editingAccount}
        onClose={() => { setShowAddModal(false); setEditingAccount(null); }}
        editingAccount={editingAccount}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ADD / EDIT ACCOUNT MODAL
// ═══════════════════════════════════════════════════════════
function AddAccountModal({
  open,
  onClose,
  editingAccount,
}: {
  open: boolean;
  onClose: () => void;
  editingAccount: TradingAccount | null;
}) {
  const { dispatch } = useApp();
  const [form, setForm] = useState({
    name: editingAccount?.name || "",
    type: editingAccount?.type || "live",
    broker: editingAccount?.broker || "IC Markets",
    platform: editingAccount?.platform || "MetaTrader 5",
    startingBalance: editingAccount?.startingBalance || 10000,
    currency: editingAccount?.currency || "USD",
    maxDailyLoss: editingAccount?.maxDailyLoss || 3,
    maxTotalDrawdown: editingAccount?.maxTotalDrawdown || 10,
    profitTarget: editingAccount?.profitTarget || 10,
    color: editingAccount?.color || ACCOUNT_COLORS[0],
  });

  const save = () => {
    if (!form.name) return;

    if (editingAccount) {
      dispatch({
        type: "UPDATE_ACCOUNT",
        id: editingAccount.id,
        updates: {
          name: form.name,
          type: form.type as TradingAccount["type"],
          broker: form.broker,
          platform: form.platform,
          startingBalance: form.startingBalance,
          currentBalance: editingAccount.currentBalance, // Keep existing balance
          currency: form.currency,
          maxDailyLoss: form.type === "funded" ? form.maxDailyLoss : null,
          maxTotalDrawdown: form.type === "funded" ? form.maxTotalDrawdown : null,
          profitTarget: form.type === "funded" ? form.profitTarget : null,
          color: form.color,
        },
      });
    } else {
      dispatch({
        type: "ADD_ACCOUNT",
        account: {
          id: genId(),
          name: form.name,
          type: form.type as TradingAccount["type"],
          broker: form.broker,
          platform: form.platform,
          startingBalance: form.startingBalance,
          currentBalance: form.startingBalance,
          currency: form.currency,
          maxDailyLoss: form.type === "funded" ? form.maxDailyLoss : null,
          maxTotalDrawdown: form.type === "funded" ? form.maxTotalDrawdown : null,
          profitTarget: form.type === "funded" ? form.profitTarget : null,
          isActive: true,
          color: form.color,
          createdAt: Date.now(),
        },
      });
    }

    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={editingAccount ? "Edit Account" : "Add Trading Account"}>
      <div className="space-y-4">
        <Input label="Account Name" placeholder="My FTMO $100K" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />

        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Account Type</label>
          <div className="grid grid-cols-2 gap-2">
            {ACCOUNT_TYPES.map((t) => (
              <button
                key={t.value}
                onClick={() => setForm({ ...form, type: t.value as any })}
                className={`px-3 py-2 rounded-[4px] text-[10px] font-mono font-bold border transition cursor-pointer text-left ${
                  form.type === t.value ? "border-voltage/50 bg-voltage/10 text-white" : "border-white/8 bg-card text-muted"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Broker" value={form.broker} onChange={(v) => setForm({ ...form, broker: v })} options={BROKERS.map((b) => ({ value: b, label: b }))} />
          <Select label="Platform" value={form.platform} onChange={(v) => setForm({ ...form, platform: v })} options={PLATFORMS.map((p) => ({ value: p, label: p }))} />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Starting Balance" type="number" prefix="$" value={form.startingBalance} onChange={(e) => setForm({ ...form, startingBalance: +e.target.value })} />
          <Select label="Currency" value={form.currency} onChange={(v) => setForm({ ...form, currency: v })} options={["USD", "EUR", "GBP", "JPY", "AUD", "CAD", "CHF", "NZD"].map((c) => ({ value: c, label: c }))} />
        </div>

        {form.type === "funded" && (
          <div className="space-y-3 pt-2 border-t border-white/5">
            <div className="text-[9px] font-mono uppercase tracking-wider text-electric">Funded Account Rules</div>
            <div className="grid grid-cols-3 gap-3">
              <Input label="Max Daily Loss %" type="number" value={form.maxDailyLoss} onChange={(e) => setForm({ ...form, maxDailyLoss: +e.target.value })} />
              <Input label="Max Drawdown %" type="number" value={form.maxTotalDrawdown} onChange={(e) => setForm({ ...form, maxTotalDrawdown: +e.target.value })} />
              <Input label="Profit Target %" type="number" value={form.profitTarget} onChange={(e) => setForm({ ...form, profitTarget: +e.target.value })} />
            </div>
          </div>
        )}

        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Account Color</label>
          <div className="flex gap-2">
            {ACCOUNT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                className="w-8 h-8 rounded-[4px] border-2 transition cursor-pointer"
                style={{ background: c, borderColor: form.color === c ? "#fff" : "transparent" }}
              />
            ))}
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <Btn variant="ghost" fullWidth onClick={onClose}>Cancel</Btn>
          <Btn variant="primary" fullWidth glow onClick={save}>
            {editingAccount ? "SAVE CHANGES" : "ADD ACCOUNT"}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}
