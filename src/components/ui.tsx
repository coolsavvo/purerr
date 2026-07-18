import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes } from "react";
import { cn } from "../utils/cn";

// ═══════════════════════════════════════════════════════════
// BUTTON
// ═══════════════════════════════════════════════════════════
interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "purple" | "danger" | "ghost" | "success" | "outline";
  size?: "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  glow?: boolean;
  loading?: boolean;
}

export function Btn({ variant = "primary", size = "md", fullWidth, glow, loading, className, children, disabled, ...props }: BtnProps) {
  const base = "inline-flex items-center justify-center gap-2 font-mono font-bold tracking-wider uppercase transition-all duration-200 rounded-[4px] disabled:opacity-40 disabled:pointer-events-none cursor-pointer select-none";
  const sizes = { sm: "text-[10px] px-3 py-2", md: "text-xs px-5 py-3", lg: "text-sm px-6 py-3.5", xl: "text-sm px-8 py-4" };
  const variants: Record<string, string> = {
    primary: `bg-voltage text-white ${glow ? "btn-glow" : "hover:brightness-110"}`,
    purple: `bg-electric text-white ${glow ? "btn-glow-purple" : "hover:brightness-110"}`,
    danger: `bg-loss text-white ${glow ? "btn-glow-red" : "hover:brightness-110"}`,
    success: `bg-win text-black ${glow ? "btn-glow-green" : "hover:brightness-110"}`,
    ghost: "bg-transparent border border-white/20 text-white hover:border-white/50 hover:bg-white/5",
    outline: "bg-transparent border border-voltage/50 text-voltage hover:bg-voltage/10",
  };
  return (
    <button className={cn(base, sizes[size], variants[variant], fullWidth && "w-full", className)} disabled={disabled || loading} {...props}>
      {loading && <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />}
      {children}
    </button>
  );
}

// ═══════════════════════════════════════════════════════════
// INPUT
// ═══════════════════════════════════════════════════════════
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  prefix?: string;
}

export function Input({ label, error, prefix, className, ...props }: InputProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-1.5">{label}</label>}
      <div className="relative flex items-center">
        {prefix && <span className="absolute left-3 text-muted text-xs font-mono">{prefix}</span>}
        <input
          className={cn(
            "w-full bg-card border border-white/8 text-white text-sm font-mono py-2.5 px-3 rounded-[4px] placeholder:text-muted/50 transition-all",
            prefix && "pl-8",
            error && "border-loss",
            className
          )}
          {...props}
        />
      </div>
      {error && <p className="text-loss text-[10px] font-mono mt-1">{error}</p>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SELECT
// ═══════════════════════════════════════════════════════════
interface SelectProps {
  label?: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
}

export function Select({ label, options, value, onChange }: SelectProps) {
  return (
    <div className="w-full">
      {label && <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-1.5">{label}</label>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-card border border-white/8 text-white text-sm font-mono py-2.5 px-3 rounded-[4px] appearance-none cursor-pointer transition-all"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// TOGGLE
// ═══════════════════════════════════════════════════════════
interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

export function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={cn(
        "flex items-center justify-between gap-3 w-full py-2.5 px-3 rounded-[4px] border transition-all cursor-pointer",
        checked ? "border-win/50 bg-win/8" : "border-white/8 bg-card"
      )}
    >
      <span className="text-sm font-mono text-white">{label}</span>
      <span
        className={cn(
          "w-10 h-5 rounded-full relative transition-all",
          checked ? "bg-win" : "bg-white/15"
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 w-4 h-4 rounded-full bg-white transition-all",
            checked ? "left-[22px]" : "left-0.5"
          )}
        />
      </span>
    </button>
  );
}

// ═══════════════════════════════════════════════════════════
// CARD
// ═══════════════════════════════════════════════════════════
export function Card({ children, className, glow }: { children: ReactNode; className?: string; glow?: string }) {
  return (
    <div
      className={cn("card p-4", className)}
      style={glow ? { borderColor: `${glow}50`, boxShadow: `0 0 16px ${glow}20` } : undefined}
    >
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// BADGE
// ═══════════════════════════════════════════════════════════
export function Badge({ children, color = "#4D6CFA", className }: { children: ReactNode; color?: string; className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center px-2 py-0.5 rounded-[3px] text-[9px] font-mono font-bold tracking-wider uppercase", className)}
      style={{ background: `${color}18`, color, border: `1px solid ${color}40` }}
    >
      {children}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════
// PROGRESS BAR
// ═══════════════════════════════════════════════════════════
export function ProgressBar({ value, max, color = "#4D6CFA", label, sub }: { value: number; max: number; color?: string; label?: string; sub?: string }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="w-full">
      {(label || sub) && (
        <div className="flex justify-between items-center mb-1.5">
          {label && <span className="text-[10px] font-mono uppercase tracking-wider text-muted">{label}</span>}
          {sub && <span className="text-[10px] font-mono text-muted">{sub}</span>}
        </div>
      )}
      <div className="w-full h-2 rounded-full bg-white/5 overflow-hidden">
        <div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CIRCULAR PROGRESS
// ═══════════════════════════════════════════════════════════
export function CircularProgress({ value, max = 100, size = 80, color = "#4D6CFA", children }: { value: number; max?: number; size?: number; color?: string; children?: ReactNode }) {
  const pct = (value / max) * 100;
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth="4" fill="none"
          strokeDasharray={c} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// MODAL / BOTTOM SHEET
// ═══════════════════════════════════════════════════════════
export function Modal({ open, onClose, children, title }: { open: boolean; onClose: () => void; children: ReactNode; title?: string }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { if (open) setTimeout(() => setVisible(true), 10); else setVisible(false); }, [open]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center" onClick={onClose}>
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div
        className={`relative w-full sm:max-w-lg bg-obsidian-2 border border-white/8 rounded-t-xl sm:rounded-xl p-6 max-h-[85vh] overflow-y-auto transition-all duration-300 ${visible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-mono font-bold text-white text-sm tracking-wider uppercase">{title}</h3>
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-[4px] bg-white/5 hover:bg-white/10 text-muted cursor-pointer">✕</button>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// STAT CARD
// ═══════════════════════════════════════════════════════════
export function StatCard({ label, value, sub, color = "#fff", icon }: { label: string; value: string | number; sub?: string; color?: string; icon?: string }) {
  return (
    <div className="card p-3.5">
      <div className="text-[9px] font-mono uppercase tracking-[0.15em] text-muted mb-2">{label}</div>
      <div className="flex items-baseline gap-2">
        {icon && <span className="text-lg">{icon}</span>}
        <span className="font-num font-bold text-2xl" style={{ color }}>{value}</span>
      </div>
      {sub && <div className="text-[10px] font-mono text-muted mt-1">{sub}</div>}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// CHIP SELECTOR
// ═══════════════════════════════════════════════════════════
export function ChipGroup({ options, selected, onChange, multi }: { options: { value: string; label: string }[]; selected: string | string[]; onChange: (v: any) => void; multi?: boolean }) {
  const isActive = (v: string) => multi ? (selected as string[]).includes(v) : selected === v;
  const toggle = (v: string) => {
    if (multi) {
      const arr = selected as string[];
      onChange(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
    } else {
      onChange(v);
    }
  };
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => toggle(o.value)}
          className={`px-3 py-1.5 rounded-[4px] text-[11px] font-mono tracking-wider border transition-all cursor-pointer ${
            isActive(o.value) ? "bg-voltage/15 border-voltage/50 text-white" : "bg-card border-white/8 text-muted hover:border-white/15"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SLIDER
// ═══════════════════════════════════════════════════════════
export function Slider({ label, value, min, max, step, onChange, unit }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; unit?: string }) {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted">{label}</span>
        <span className="font-num font-bold text-sm text-white">{value}{unit}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
        style={{
          background: `linear-gradient(to right, #4D6CFA ${((value - min) / (max - min)) * 100}%, rgba(255,255,255,0.08) ${((value - min) / (max - min)) * 100}%)`,
        }}
      />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// STEPPER
// ═══════════════════════════════════════════════════════════
export function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-[10px] font-mono uppercase tracking-[0.15em] text-muted">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => onChange(Math.max(min, value - 1))} className="w-10 h-10 rounded-[4px] bg-card border border-white/8 text-white font-mono text-lg flex items-center justify-center hover:bg-white/5 cursor-pointer">−</button>
        <div className="flex-1 text-center font-num font-bold text-2xl text-white">{value}</div>
        <button type="button" onClick={() => onChange(Math.min(max, value + 1))} className="w-10 h-10 rounded-[4px] bg-card border border-white/8 text-white font-mono text-lg flex items-center justify-center hover:bg-white/5 cursor-pointer">+</button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SECTION HEADER
// ═══════════════════════════════════════════════════════════
export function SectionHeader({ title, sub, action }: { title: string; sub?: string; action?: ReactNode }) {
  return (
    <div className="flex items-end justify-between mb-4">
      <div>
        <h3 className="font-mono font-bold text-white text-sm tracking-wider uppercase">{title}</h3>
        {sub && <p className="text-[11px] text-muted mt-0.5">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// EMPTY STATE
// ═══════════════════════════════════════════════════════════
export function EmptyState({ icon, title, sub }: { icon: string; title: string; sub: string }) {
  return (
    <div className="text-center py-12 px-6">
      <div className="text-4xl mb-3">{icon}</div>
      <div className="font-mono font-bold text-white text-sm">{title}</div>
      <div className="text-muted text-xs mt-1">{sub}</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ANIMATED COUNTER
// ═══════════════════════════════════════════════════════════
export function AnimatedNumber({ value, prefix = "", suffix = "", color = "#fff", size = "text-4xl" }: { value: number; prefix?: string; suffix?: string; color?: string; size?: string }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    const start = display;
    const diff = value - start;
    const duration = 800;
    const startTime = Date.now();
    const step = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(start + diff * eased);
      if (progress < 1) ref.current = requestAnimationFrame(step);
    };
    ref.current = requestAnimationFrame(step);
    return () => { if (ref.current) cancelAnimationFrame(ref.current); };
  }, [value]);
  return (
    <span className={`font-num font-black ${size}`} style={{ color }}>
      {prefix}{Math.round(display)}{suffix}
    </span>
  );
}
