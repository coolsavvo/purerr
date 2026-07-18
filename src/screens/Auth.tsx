import { useState, useEffect } from "react";
import { useApp } from "../store";
import { signUp, signIn, signInWithGoogle } from "../lib/db";
import { isSupabaseConfigured } from "../lib/supabase";
import { Btn, Input, Select, Slider, Stepper, ChipGroup } from "../components/ui";

// ═══════════════════════════════════════════════════════════
// SPLASH SCREEN
// ═══════════════════════════════════════════════════════════
export function SplashScreen() {
  const { state, dispatch } = useApp();

  useEffect(() => {
    // If still loading (checking Supabase session), wait
    if (state.isLoading) return;

    // If Supabase is not configured, go to app in demo mode
    if (!isSupabaseConfigured) {
      dispatch({ type: "SET_AUTH", screen: "app" });
      return;
    }

    // If user is already logged in (userId exists), go to app
    if (state.userId) {
      dispatch({ type: "SET_AUTH", screen: "app" });
      return;
    }

    // Otherwise, show splash then go to onboarding
    const t = setTimeout(() => dispatch({ type: "SET_AUTH", screen: "onboarding" }), 2200);
    return () => clearTimeout(t);
  }, [state.isLoading, state.userId]);

  return (
    <div className="min-h-dvh flex flex-col items-center justify-center bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-60" />
      <div className="absolute inset-0 radial-glow" />
      <div className="relative text-center fade-in">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="w-14 h-14 rounded-lg flex items-center justify-center" style={{ background: "linear-gradient(135deg,#4D6CFA,#7B2FFF)" }}>
            <span className="font-mono text-white font-black text-2xl">P</span>
            <span className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-win shadow-[0_0_10px_#00FF85]" />
          </div>
        </div>
        <h1 className="font-mono font-black text-white text-4xl tracking-tight">
          Pure<span className="text-gradient">RR</span>
        </h1>
        <p className="text-muted text-sm font-mono mt-3 tracking-wider">Master Your Risk. Protect Your Edge.</p>
        <div className="mt-10 flex items-center justify-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-voltage animate-pulse" />
          <span className="w-1.5 h-1.5 rounded-full bg-voltage/50 animate-pulse" style={{ animationDelay: "0.2s" }} />
          <span className="w-1.5 h-1.5 rounded-full bg-voltage/30 animate-pulse" style={{ animationDelay: "0.4s" }} />
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// ONBOARDING SCREEN
// ═══════════════════════════════════════════════════════════
const slides = [
  { icon: "⚡", title: "Calculate With Precision", text: "Know your exact lot size before every single trade. No guessing." },
  { icon: "🔒", title: "Trade With Discipline", text: "PureRR locks your tools when you break your rules. No exceptions." },
  { icon: "🧠", title: "Improve With AI", text: "Our AI analyzes your behavior and tells you exactly what to fix." },
];

export function OnboardingScreen() {
  const { dispatch } = useApp();
  const [step, setStep] = useState(0);
  const next = () => { if (step < 2) setStep(step + 1); else dispatch({ type: "SET_AUTH", screen: "login" }); };
  const s = slides[step];
  return (
    <div className="min-h-dvh flex flex-col bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <div className="absolute inset-0 radial-glow opacity-50" />
      <div className="flex-1 flex flex-col items-center justify-center relative px-6">
        <div key={step} className="text-center fade-up max-w-sm">
          <div className="text-7xl mb-6">{s.icon}</div>
          <h2 className="font-mono font-black text-white text-2xl sm:text-3xl leading-tight">{s.title}</h2>
          <p className="text-muted text-base mt-4 leading-relaxed">{s.text}</p>
        </div>
      </div>
      <div className="relative px-6 pb-10 space-y-4">
        <div className="flex justify-center gap-2 mb-6">
          {slides.map((_, i) => (
            <div key={i} className={`h-1 rounded-full transition-all ${i === step ? "w-8 bg-voltage" : "w-3 bg-white/15"}`} />
          ))}
        </div>
        <Btn variant="primary" size="lg" fullWidth glow onClick={next}>
          {step < 2 ? "CONTINUE" : "GET STARTED →"}
        </Btn>
        {step < 2 && (
          <button onClick={() => dispatch({ type: "SET_AUTH", screen: "login" })} className="w-full text-center text-muted text-xs font-mono tracking-wider hover:text-white transition cursor-pointer">
            SKIP
          </button>
        )}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// LOGIN SCREEN
// ═══════════════════════════════════════════════════════════
export function LoginScreen() {
  const { dispatch } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!email || !password) {
      setError("Please enter email and password.");
      return;
    }

    setError("");
    setLoading(true);

    if (!isSupabaseConfigured) {
      // Demo mode: skip real auth
      dispatch({ type: "LOGIN", name: email.split("@")[0] || "Trader", email });
      dispatch({ type: "SET_AUTH", screen: "app" });
      setLoading(false);
      return;
    }

    const { data, error: authError } = await signIn(email, password);

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data?.user) {
      dispatch({
        type: "LOGIN",
        name: data.user.user_metadata?.name || email.split("@")[0],
        email: data.user.email || email,
        userId: data.user.id,
      });
      dispatch({ type: "SET_AUTH", screen: "app" });
    }

    setLoading(false);
  };

  const loginWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      dispatch({ type: "LOGIN", name: "GoogleUser", email: "user@gmail.com" });
      dispatch({ type: "SET_AUTH", screen: "app" });
      return;
    }

    setLoading(true);
    const { error: authError } = await signInWithGoogle();
    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
    // Google OAuth redirects — no need to handle success here
  };

  return (
    <div className="min-h-dvh flex flex-col bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute inset-0 radial-glow opacity-40" />
      <div className="flex-1 flex flex-col items-center justify-center relative px-6">
        <div className="w-full max-w-sm fade-up">
          <div className="flex items-center gap-2 mb-8 justify-center">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center relative" style={{ background: "linear-gradient(135deg,#4D6CFA,#7B2FFF)" }}>
              <span className="font-mono text-white font-black text-lg">P</span>
              <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-win" />
            </div>
            <span className="font-mono font-bold text-white text-xl">Pure<span className="text-voltage">RR</span></span>
          </div>
          <h2 className="font-mono font-black text-white text-2xl text-center mb-8">ENTER PURRR</h2>

          {error && (
            <div className="mb-4 rounded-[4px] p-3 border border-loss/50 bg-loss/10 text-loss text-xs font-mono">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Input label="Email" type="email" placeholder="trader@purerr.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="text-right mt-2">
            <button className="text-voltage text-xs font-mono hover:underline cursor-pointer">Forgot Password?</button>
          </div>
          <div className="mt-6">
            <Btn variant="primary" size="lg" fullWidth glow loading={loading} onClick={login}>ENTER PURRR →</Btn>
          </div>
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-white/8" />
            <span className="text-muted text-[10px] font-mono">OR</span>
            <div className="flex-1 h-px bg-white/8" />
          </div>
          <Btn variant="ghost" size="md" fullWidth onClick={loginWithGoogle}>
            <svg viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/><path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            SIGN IN WITH GOOGLE
          </Btn>
          <div className="mt-6 text-center">
            <span className="text-muted text-xs">Don't have an account? </span>
            <button onClick={() => dispatch({ type: "SET_AUTH", screen: "signup" })} className="text-voltage text-xs font-bold cursor-pointer hover:underline">CREATE ACCOUNT</button>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-4 text-center">
              <span className="text-[10px] font-mono text-warn/80">⚠ Running in demo mode — connect Supabase for real auth</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// SIGNUP SCREEN
// ═══════════════════════════════════════════════════════════
export function SignupScreen() {
  const { dispatch } = useApp();
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "", experience: "intermediate" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const signup = async () => {
    if (!form.name || !form.email || !form.password) {
      setError("Please fill in all fields.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setError("");
    setLoading(true);

    if (!isSupabaseConfigured) {
      // Demo mode: skip real auth
      dispatch({ type: "SET_USER", user: { name: form.name, email: form.email, experience: form.experience } });
      dispatch({ type: "SET_AUTH", screen: "profile-setup" });
      setLoading(false);
      return;
    }

    const { data, error: authError } = await signUp(form.email, form.password, form.name);

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data?.user) {
      dispatch({ type: "SET_USER", user: { name: form.name, email: form.email, experience: form.experience } });
      dispatch({ type: "SET_USER_ID", userId: data.user.id });
      // Profile was created in signUp() — go to profile setup
      dispatch({ type: "SET_AUTH", screen: "profile-setup" });
    }

    setLoading(false);
  };

  const signupWithGoogle = async () => {
    if (!isSupabaseConfigured) {
      dispatch({ type: "SET_AUTH", screen: "profile-setup" });
      return;
    }

    setLoading(true);
    const { error: authError } = await signInWithGoogle();
    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
    // Google OAuth redirects
  };

  return (
    <div className="min-h-dvh flex flex-col bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="absolute inset-0 radial-glow opacity-40" />
      <div className="flex-1 flex flex-col items-center justify-center relative px-6 py-12">
        <div className="w-full max-w-sm fade-up">
          <h2 className="font-mono font-black text-white text-2xl text-center mb-2">CREATE ACCOUNT</h2>
          <p className="text-muted text-xs text-center font-mono mb-8">Join disciplined traders worldwide.</p>

          {error && (
            <div className="mb-4 rounded-[4px] p-3 border border-loss/50 bg-loss/10 text-loss text-xs font-mono">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <Input label="Full Name" placeholder="John Doe" value={form.name} onChange={(e) => set("name", e.target.value)} />
            <Input label="Email" type="email" placeholder="john@example.com" value={form.email} onChange={(e) => set("email", e.target.value)} />
            <Input label="Password" type="password" placeholder="••••••••" value={form.password} onChange={(e) => set("password", e.target.value)} />
            <Input label="Confirm Password" type="password" placeholder="••••••••" value={form.confirm} onChange={(e) => set("confirm", e.target.value)} />
            <Select
              label="Trading Experience"
              value={form.experience}
              onChange={(v) => set("experience", v)}
              options={[
                { value: "beginner", label: "Beginner" },
                { value: "intermediate", label: "Intermediate" },
                { value: "advanced", label: "Advanced" },
                { value: "professional", label: "Professional" },
              ]}
            />
          </div>
          <div className="mt-6">
            <Btn variant="purple" size="lg" fullWidth glow loading={loading} onClick={signup}>CREATE ACCOUNT →</Btn>
          </div>
          <div className="my-6 flex items-center gap-4">
            <div className="flex-1 h-px bg-white/8" />
            <span className="text-muted text-[10px] font-mono">OR</span>
            <div className="flex-1 h-px bg-white/8" />
          </div>
          <Btn variant="ghost" size="md" fullWidth onClick={signupWithGoogle}>
            <svg viewBox="0 0 24 24" className="w-4 h-4"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"/></svg>
            SIGN UP WITH GOOGLE
          </Btn>
          <div className="mt-6 text-center">
            <span className="text-muted text-xs">Already have an account? </span>
            <button onClick={() => dispatch({ type: "SET_AUTH", screen: "login" })} className="text-voltage text-xs font-bold cursor-pointer hover:underline">SIGN IN</button>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-4 text-center">
              <span className="text-[10px] font-mono text-warn/80">⚠ Running in demo mode — connect Supabase for real auth</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════
// PROFILE SETUP SCREEN
// ═══════════════════════════════════════════════════════════
export function ProfileSetupScreen() {
  const { state, dispatch } = useApp();
  const u = state.user!;
  const [form, setForm] = useState({
    tradingStyle: u.tradingStyle,
    accountSize: u.accountSize,
    riskPerTrade: u.riskPerTrade,
    maxDailyLoss: u.maxDailyLoss,
    maxTradesPerDay: u.maxTradesPerDay,
    maxConsecutiveLosses: u.maxConsecutiveLosses,
    approvedSessions: u.approvedSessions,
    startHour: u.approvedHours.start,
    endHour: u.approvedHours.end,
    minRR: u.minRR,
  });

  const save = async () => {
    // Update local state
    dispatch({
      type: "SET_USER",
      user: {
        tradingStyle: form.tradingStyle as any,
        accountSize: form.accountSize,
        riskPerTrade: form.riskPerTrade,
        maxDailyLoss: form.maxDailyLoss,
        maxTradesPerDay: form.maxTradesPerDay,
        maxConsecutiveLosses: form.maxConsecutiveLosses,
        approvedSessions: form.approvedSessions,
        approvedHours: { start: form.startHour, end: form.endHour },
        minRR: form.minRR,
      },
    });

    // Save to Supabase if connected
    if (isSupabaseConfigured && state.userId) {
      const { updateProfile } = await import("../lib/db");
      await updateProfile(state.userId, {
        trading_style: form.tradingStyle,
        account_size: form.accountSize,
        risk_per_trade: form.riskPerTrade,
        max_daily_loss: form.maxDailyLoss,
        max_trades_per_day: form.maxTradesPerDay,
        max_consecutive_losses: form.maxConsecutiveLosses,
        approved_sessions: form.approvedSessions,
        approved_hours_start: form.startHour,
        approved_hours_end: form.endHour,
        min_rr: form.minRR,
      });
    }

    dispatch({ type: "SET_AUTH", screen: "app" });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-obsidian relative overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-30" />
      <div className="flex-1 relative px-6 py-10 overflow-y-auto max-w-lg mx-auto w-full">
        <div className="fade-up">
          <div className="text-center mb-8">
            <h2 className="font-mono font-black text-white text-2xl">SET YOUR TRADING RULES</h2>
            <p className="text-muted text-xs mt-2 font-mono">These rules will govern your entire experience.</p>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Trading Style</label>
              <ChipGroup
                options={[{ value: "forex", label: "Forex" }, { value: "futures", label: "Futures" }, { value: "both", label: "Both" }]}
                selected={form.tradingStyle}
                onChange={(v: string) => setForm((p) => ({ ...p, tradingStyle: v as any }))}
              />
            </div>
            <Input label="Account Size" type="number" prefix="$" value={form.accountSize} onChange={(e) => setForm((p) => ({ ...p, accountSize: +e.target.value }))} />
            <Slider label="Risk Per Trade" value={form.riskPerTrade} min={0.25} max={5} step={0.25} onChange={(v) => setForm((p) => ({ ...p, riskPerTrade: v }))} unit="%" />
            <Slider label="Max Daily Loss" value={form.maxDailyLoss} min={1} max={10} step={0.5} onChange={(v) => setForm((p) => ({ ...p, maxDailyLoss: v }))} unit="%" />
            <Stepper label="Max Trades Per Day" value={form.maxTradesPerDay} min={1} max={10} onChange={(v) => setForm((p) => ({ ...p, maxTradesPerDay: v }))} />
            <Stepper label="Max Consecutive Losses" value={form.maxConsecutiveLosses} min={1} max={5} onChange={(v) => setForm((p) => ({ ...p, maxConsecutiveLosses: v }))} />

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Approved Sessions</label>
              <ChipGroup
                multi
                options={[{ value: "london", label: "London" }, { value: "newyork", label: "New York" }, { value: "asian", label: "Asian" }, { value: "overlap", label: "Overlap" }]}
                selected={form.approvedSessions}
                onChange={(v: string[]) => setForm((p) => ({ ...p, approvedSessions: v }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input label="Trading Hours From" type="time" value={form.startHour} onChange={(e) => setForm((p) => ({ ...p, startHour: e.target.value }))} />
              <Input label="Trading Hours To" type="time" value={form.endHour} onChange={(e) => setForm((p) => ({ ...p, endHour: e.target.value }))} />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase tracking-[0.15em] text-muted mb-2">Minimum RR Ratio</label>
              <ChipGroup
                options={[{ value: "1", label: "1:1" }, { value: "1.5", label: "1:1.5" }, { value: "2", label: "1:2" }, { value: "2.5", label: "1:2.5" }, { value: "3", label: "1:3" }]}
                selected={String(form.minRR)}
                onChange={(v: string) => setForm((p) => ({ ...p, minRR: +v }))}
              />
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <Btn variant="purple" size="lg" fullWidth glow onClick={save}>LOCK IN MY RULES</Btn>
            <p className="text-center text-muted text-[10px] font-mono leading-relaxed">
              You can change these in Settings. But every change is logged and reviewed by your AI coach.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
