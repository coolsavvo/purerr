# 🚀 Deploy PureRR — Go Live Guide

## STEP 1: Set Up Supabase (Your Backend)

### 1.1 Create a Supabase project
- Go to [supabase.com](https://supabase.com)
- Click **New Project**
- Name it `purerr`
- Choose a region close to your users
- Set a database password (save it somewhere)

### 1.2 Run the database schema
- In your Supabase dashboard: **SQL Editor** → **New Query**
- Open `schema.sql` from this project
- Copy everything and paste it into the SQL Editor
- Click **Run** (creates all tables, RLS policies, triggers)

### 1.3 Enable authentication
- Go to **Authentication** → **Providers**
- Enable **Email** (toggle it on)
- (Optional) Enable **Google** — requires OAuth credentials from [Google Cloud Console](https://console.cloud.google.com)

### 1.4 Get your credentials
- Go to **Project Settings** → **API**
- Copy **Project URL** (looks like `https://xxxxx.supabase.co`)
- Copy **anon public** key (starts with `eyJ...`)

---

## STEP 2: Deploy to Vercel (Your Frontend)

### Option A: Deploy from GitHub (Recommended)

**2A.1 Push code to GitHub**
```bash
# In your project folder:
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/purerr.git
git push -u origin main
```

**2A.2 Connect Vercel**
1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up** → **Continue with GitHub**
3. Click **Add New Project**
4. Select your `purerr` repository
5. Vercel auto-detects Vite — click **Deploy**

**2A.3 Add environment variables**
After first deploy (it will fail without env vars):
1. Go to your project in Vercel
2. Click **Settings** → **Environment Variables**
3. Add these:

| Name | Value |
|------|-------|
| `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` |
| `VITE_SUPABASE_ANON_KEY` | `eyJhbGci...` |

4. Click **Save**
5. Go to **Deployments** → click **Redeploy** on the latest deployment

**Done!** Vercel gives you a URL like `purerr.vercel.app`

---

### Option B: Deploy from CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy (from your project folder)
vercel

# It will ask you questions:
# ? Set up and deploy? → Y
# ? Which scope? → (your account)
# ? Link to existing project? → N
# ? Project name? → purerr
# ? Directory where code is located? → ./
# ? Override settings? → N

# Add env vars
vercel env add VITE_SUPABASE_URL
vercel env add VITE_SUPABASE_ANON_KEY

# Redeploy with env vars
vercel --prod
```

---

## STEP 3: Deploy the TradingView Webhook (Optional)

If you want TradingView to auto-log trades:

```bash
# Install Supabase CLI
npm i -g supabase

# Login
supabase login

# Link to your project
supabase link --project-ref YOUR_PROJECT_REF
# (Find YOUR_PROJECT_REF in your Supabase URL: https://PROJECT_REF.supabase.co)

# Set the service role key
supabase secrets set SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
# (Find it in Supabase → Project Settings → API → service_role)

# Deploy the webhook function
supabase functions deploy tradingview-webhook
```

Your webhook URL will be:
`https://YOUR_PROJECT_REF.supabase.co/functions/v1/tradingview-webhook`

---

## STEP 4: Custom Domain (Optional)

### On Vercel:
1. Go to your project → **Settings** → **Domains**
2. Enter your domain (e.g., `purerr.com`)
3. Follow the DNS instructions (add a CNAME record)
4. SSL is automatic

### Recommended domains:
- `purerr.com`
- `purrr.app`
- `myprurr.com`

Buy from [Namecheap](https://namecheap.com) (~$10/year) or [Cloudflare Registrar](https://cloudflare.com) (at cost).

---

## STEP 5: Verify Everything Works

### Checklist:
- [ ] Site loads at your Vercel URL
- [ ] Sign up creates a new account
- [ ] Login works
- [ ] Profile setup saves to Supabase
- [ ] Trade logging works (check Supabase → Table Editor → trades)
- [ ] TradingView chart loads on Accounts page
- [ ] Account creation works
- [ ] Dashboard shows stats
- [ ] AI Coach page loads
- [ ] Kill-Switch activates/deactivates

### If something doesn't work:
1. Check browser console (F12) for errors
2. Check Vercel deployment logs (Vercel → Deployments → click latest → Logs)
3. Check Supabase logs (Supabase → Logs → Postgres/Auth)
4. Verify env vars are set correctly in Vercel

---

## Production Checklist

### Security:
- [ ] RLS is enabled on all tables (run `schema.sql`)
- [ ] Supabase anon key is NOT the service_role key
- [ ] Service role key is only in Supabase Edge Function secrets
- [ ] Email confirmation is enabled (Authentication → Settings)

### Performance:
- [ ] Images are optimized (use WebP/AVIF)
- [ ] Supabase connection pooling is enabled (default)
- [ ] Database indexes are created (run `schema.sql`)

### Monitoring:
- [ ] Supabase dashboard → Database → check query performance
- [ ] Vercel Analytics is enabled (free)
- [ ] Error tracking (optional: Sentry free tier)

---

## Costs

| Service | Free Tier | Paid |
|---------|-----------|------|
| **Supabase** | 500MB database, 50K auth users, 500MB storage, 500K edge function invocations | $25/mo (Pro) |
| **Vercel** | 100GB bandwidth, automatic SSL, serverless functions | $20/mo (Pro) |
| **Domain** | — | ~$10/year |
| **Total** | **$0/month for most early-stage apps** | ~$45/mo at scale |

---

## Quick Reference

```bash
# Local development
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Deploy to Vercel
vercel --prod

# Deploy Supabase edge function
supabase functions deploy tradingview-webhook
```
