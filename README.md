# PureRR — Master Your Risk. Protect Your Edge.

A risk management and discipline platform for serious Forex and Futures traders.

## What it does

- **Risk Calculator** — Instant position sizing for Forex and Futures
- **Pre-Flight Checklist** — 5-point discipline gate before every trade
- **Trade Journal** — Log every trade with emotions, tags, screenshots
- **Kill-Switch** — Auto-locks your tools after consecutive losses
- **AI Coach** — Weekly performance analysis powered by GPT-4
- **TradingView Integration** — Auto-track trades from TradingView alerts
- **Multi-Account** — Track live, funded, demo accounts separately
- **Embedded Charts** — Live TradingView charts inside the app
- **Discipline Scoring** — Gamified rank system (Retail → Elite)
- **Prop Firm Tracker** — Monitor funded account challenge progress

## Quick Start

### 1. Install
```bash
npm install
```

### 2. Configure Supabase
```bash
cp .env.example .env
```
Fill in your Supabase URL and anon key from [supabase.com](https://supabase.com).

### 3. Run database schema
Copy `schema.sql` → Supabase SQL Editor → Run

### 4. Start
```bash
npm run dev
```

### 5. Deploy
See [DEPLOY.md](./DEPLOY.md) for full deployment guide.

## Tech Stack

- **Frontend:** React 19 + TypeScript + Vite + Tailwind CSS 4
- **Backend:** Supabase (PostgreSQL + Auth + Edge Functions)
- **Charts:** Recharts + TradingView Widget
- **Payments:** Stripe (ready for integration)
- **AI:** OpenAI GPT-4 (ready for integration)

## Project Structure

```
src/
├── lib/
│   ├── supabase.ts        # Supabase client
│   ├── database.types.ts   # DB types
│   ├── db.ts               # Auth + CRUD operations
│   └── webhooks.ts         # TradingView webhook + PineScript
├── components/
│   ├── ui.tsx              # Reusable UI components
│   └── TradingViewChart.tsx # TradingView embed
├── screens/
│   ├── Auth.tsx            # Login, Signup, Profile Setup
│   ├── Dashboard.tsx       # Main dashboard with stats
│   ├── Calculator.tsx      # Position size calculator
│   ├── Journal.tsx         # Trade journal + logging
│   ├── Performance.tsx     # Analytics + equity curve
│   ├── AICoach.tsx         # AI performance coach
│   ├── Accounts.tsx        # Multi-account manager + charts
│   ├── Integrations.tsx    # TradingView webhook setup
│   ├── Settings.tsx        # User settings
│   └── ...
├── store.tsx               # Global state (Context + Reducer)
├── utils.ts                # Calculator math + helpers
└── App.tsx                 # Main app shell + routing
```

## License

Private — All rights reserved.
