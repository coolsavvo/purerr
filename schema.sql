-- ═══════════════════════════════════════════════════════════
-- PURE SUPABASE SCHEMA
-- ═══════════════════════════════════════════════════════════
-- Run this in your Supabase SQL Editor:
--   Dashboard → SQL Editor → New Query → Paste → Run
-- ═══════════════════════════════════════════════════════════

-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ═══════════════════════════════════════════════════════════
-- TABLE 1: PROFILES
-- Stores user profile and trading rules.
-- One row per user, linked to auth.users via id.
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.profiles (
  id              UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  name            TEXT NOT NULL DEFAULT '',
  email           TEXT NOT NULL DEFAULT '',
  experience      TEXT NOT NULL DEFAULT 'intermediate',
  trading_style   TEXT NOT NULL DEFAULT 'both' CHECK (trading_style IN ('forex', 'futures', 'both')),
  account_size    NUMERIC NOT NULL DEFAULT 10000,
  risk_per_trade  NUMERIC NOT NULL DEFAULT 1,
  max_daily_loss  NUMERIC NOT NULL DEFAULT 3,
  max_trades_per_day      INTEGER NOT NULL DEFAULT 3,
  max_consecutive_losses  INTEGER NOT NULL DEFAULT 3,
  approved_sessions       TEXT[] NOT NULL DEFAULT ARRAY['london', 'newyork']::TEXT[],
  approved_hours_start    TEXT NOT NULL DEFAULT '08:00',
  approved_hours_end      TEXT NOT NULL DEFAULT '17:00',
  min_rr          NUMERIC NOT NULL DEFAULT 2,
  is_pro          BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Auto-update the updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_profiles_updated ON public.profiles;
CREATE TRIGGER on_profiles_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- ═══════════════════════════════════════════════════════════
-- TABLE 2: TRADING ACCOUNTS
-- Stores multiple accounts per user (live, funded, demo, etc.)
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.accounts (
  id                UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id           UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name              TEXT NOT NULL DEFAULT 'My Account',
  type              TEXT NOT NULL DEFAULT 'live' CHECK (type IN ('live', 'funded', 'demo', 'paper')),
  broker            TEXT NOT NULL DEFAULT '',
  platform          TEXT NOT NULL DEFAULT '',
  starting_balance  NUMERIC NOT NULL DEFAULT 10000,
  current_balance   NUMERIC NOT NULL DEFAULT 10000,
  currency          TEXT NOT NULL DEFAULT 'USD',
  max_daily_loss    NUMERIC,
  max_total_drawdown NUMERIC,
  profit_target     NUMERIC,
  is_active         BOOLEAN NOT NULL DEFAULT true,
  color             TEXT NOT NULL DEFAULT '#4D6CFA',
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_accounts_user ON public.accounts(user_id);

ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own accounts"
  ON public.accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own accounts"
  ON public.accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own accounts"
  ON public.accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own accounts"
  ON public.accounts FOR DELETE
  USING (auth.uid() = user_id);

DROP TRIGGER IF EXISTS on_accounts_updated ON public.accounts;
CREATE TRIGGER on_accounts_updated
  BEFORE UPDATE ON public.accounts
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();


-- ═══════════════════════════════════════════════════════════
-- TABLE 3: TRADES
-- Stores every trade a user logs.
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.trades (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  account_id      UUID REFERENCES public.accounts(id) ON DELETE SET NULL,
  timestamp       TIMESTAMPTZ NOT NULL DEFAULT now(),
  instrument      TEXT NOT NULL,
  direction       TEXT NOT NULL CHECK (direction IN ('long', 'short')),
  entry           NUMERIC NOT NULL,
  stop            NUMERIC NOT NULL,
  target          NUMERIC NOT NULL,
  exit_price      NUMERIC,
  result          TEXT CHECK (result IN ('win', 'loss', 'breakeven')),
  rr              NUMERIC NOT NULL DEFAULT 0,
  risk_amount     NUMERIC NOT NULL DEFAULT 0,
  reward_amount   NUMERIC NOT NULL DEFAULT 0,
  pips            NUMERIC NOT NULL DEFAULT 0,
  tags            TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  timeframe       TEXT NOT NULL DEFAULT '1H',
  session         TEXT NOT NULL DEFAULT 'london',
  rules_followed  BOOLEAN NOT NULL DEFAULT true,
  stop_moved      BOOLEAN NOT NULL DEFAULT false,
  early_exit      BOOLEAN NOT NULL DEFAULT false,
  revenge_trade   BOOLEAN NOT NULL DEFAULT false,
  fomo_trade      BOOLEAN NOT NULL DEFAULT false,
  emotion         TEXT NOT NULL DEFAULT 'locked_in',
  conviction      INTEGER NOT NULL DEFAULT 3 CHECK (conviction BETWEEN 1 AND 5),
  notes           TEXT NOT NULL DEFAULT '',
  is_backtest     BOOLEAN NOT NULL DEFAULT false,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Index for fast user-scoped queries
CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);
CREATE INDEX IF NOT EXISTS idx_trades_user_timestamp ON public.trades(user_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_trades_user_instrument ON public.trades(user_id, instrument);

-- ═══════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY (RLS)
-- Users can only read/write their own data.
-- ═══════════════════════════════════════════════════════════

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only see and edit their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

-- Trades: users can only see and edit their own trades
CREATE POLICY "Users can view own trades"
  ON public.trades FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own trades"
  ON public.trades FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own trades"
  ON public.trades FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own trades"
  ON public.trades FOR DELETE
  USING (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════
-- AUTO-CREATE PROFILE ON SIGNUP
-- When a new user signs up via Supabase Auth,
-- automatically create a profile row.
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', ''),
    COALESCE(NEW.email, '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- ═══════════════════════════════════════════════════════════
-- TABLE 3: WEBHOOK LOGS (for TradingView integration)
-- Stores incoming webhook payloads for debugging.
-- ═══════════════════════════════════════════════════════════
CREATE TABLE IF NOT EXISTS public.webhook_logs (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id         UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  payload         JSONB,
  trade_id        UUID,
  status          TEXT NOT NULL DEFAULT 'success',
  error_message   TEXT,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_webhook_logs_user ON public.webhook_logs(user_id, created_at DESC);

ALTER TABLE public.webhook_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own webhook logs"
  ON public.webhook_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert webhook logs"
  ON public.webhook_logs FOR INSERT
  WITH CHECK (true);  -- Edge function uses service role


-- ═══════════════════════════════════════════════════════════
-- TABLE 4: API KEYS (for TradingView webhook auth)
-- ═══════════════════════════════════════════════════════════
-- Add api_key column to profiles for webhook authentication
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS api_key TEXT UNIQUE;

-- Index for fast webhook auth lookup
CREATE INDEX IF NOT EXISTS idx_profiles_api_key ON public.profiles(api_key) WHERE api_key IS NOT NULL;


-- ═══════════════════════════════════════════════════════════
-- DONE
-- ═══════════════════════════════════════════════════════════
-- Next steps:
-- 1. Enable Email auth: Authentication → Providers → Email (enable)
-- 2. (Optional) Enable Google auth: Authentication → Providers → Google
-- 3. Create a .env file with your Supabase URL and anon key
-- 4. Run the app: npm run dev
-- 5. Deploy Edge Function: supabase functions deploy tradingview-webhook
-- ═══════════════════════════════════════════════════════════
