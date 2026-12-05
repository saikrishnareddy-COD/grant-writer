# GrantWriter Deployment Guide

## Prerequisites (Create These Accounts First)

| Service | URL | Free Tier |
|---------|-----|-----------|
| **GitHub** | github.com | ✅ Unlimited public repos |
| **Supabase** | supabase.com | ✅ 500MB DB, 1GB bandwidth |
| **Stripe** | stripe.com | ✅ Test mode free |
| **OpenRouter** | openrouter.ai | ✅ $1 free credits on signup |
| **Vercel** | vercel.com | ✅ Hobby free |

---

## Step 1: Push to GitHub

```bash
cd /home/saikrishnareddy/grant-writer
git init
git add .
git commit -m "Initial commit: GrantWriter MVP"
gh repo create grant-writer --public --source=. --remote=origin --push
# OR manually: create repo at github.com/new, then:
# git remote add origin https://github.com/YOUR_USERNAME/grant-writer.git
# git branch -M main
# git push -u origin main
```

---

## Step 2: Supabase Setup

### 2.1 Create Project
1. Go to https://supabase.com/dashboard → "New Project"
2. Choose org, name: `grant-writer`, generate password, region closest to you
3. Wait 2 minutes for provisioning

### 2.2 Run Database Schema
Go to **SQL Editor** → "New Query" → Paste and run:

```sql
-- COPY FROM src/lib/supabase/schema.sql
-- (The entire file content)
```

Then run migration:
```sql
-- COPY FROM supabase/migrations/001_add_increment_function.sql
```

### 2.3 Enable Auth Providers
**Authentication → Providers:**
- ✅ **Email** (enabled by default)
- **GitHub**: Create OAuth app at https://github.com/settings/developers
  - Homepage: `https://your-project.supabase.co`
  - Callback: `https://your-project.supabase.co/auth/v1/callback`
  - Copy Client ID + Secret → Supabase GitHub provider config
- **Google**: Google Cloud Console → APIs & Services → Credentials
  - Create OAuth 2.0 Client ID
  - Authorized redirect: `https://your-project.supabase.co/auth/v1/callback`
  - Copy Client ID + Secret → Supabase Google provider config

### 2.4 Get API Keys
**Settings → API:**
- `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
- `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Step 3: Stripe Test Mode

### 3.1 Create Account
https://dashboard.stripe.com/register → Complete onboarding

### 3.2 Create Prices (Test Mode)
**Products → Add Product:**
1. **GrantWriter Student** → Recurring $30/month → Copy `price_...` → `STRIPE_PRICE_STUDENT`
2. **GrantWriter Pro** → Recurring $50/month → Copy `price_...` → `STRIPE_PRICE_PRO`

### 3.3 Create Webhook
**Developers → Webhooks → Add Endpoint:**
- URL: `https://YOUR_VERCEL_APP.vercel.app/api/stripe/webhook`
- Events to send:
  - `checkout.session.completed`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`
  - `invoice.payment_failed`
- Copy **Signing Secret** → `STRIPE_WEBHOOK_SECRET`

### 3.4 Get API Keys
**Developers → API Keys:**
- Publishable key → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
- Secret key → `STRIPE_SECRET_KEY`

---

## Step 4: OpenRouter API Key

1. Go to https://openrouter.ai → Sign up
2. **Keys → Create Key** → Name: "GrantWriter"
3. **Credits → Add $5-10** (Claude 3.5 Sonnet ~$3/1M tokens)
3. Copy key → `OPENROUTER_API_KEY`

---

## Step 5: Deploy to Vercel

### Option A: GitHub Integration (Recommended)
1. Go to https://vercel.com/new
2. "Import Git Repository" → Select your `grant-writer` repo
3. Framework: Next.js (auto-detected)
4. **Add Environment Variables** (see table below)
5. Click **Deploy**

### Option B: Vercel CLI
```bash
npm i -g vercel
vercel login
cd /home/saikrishnareddy/grant-writer
vercel --prod
# Follow prompts, add env vars when asked
```

---

## Step 6: Environment Variables (Vercel Dashboard)

Go to **Project → Settings → Environment Variables** → Add all:

| Variable | Value | Environment |
|----------|-------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://xxxxx.supabase.co` | All |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `eyJhbGciOiJIUzI1NiIs...` | All |
| `OPENROUTER_API_KEY` | `sk-or-v1-xxxxx` | All |
| `STRIPE_SECRET_KEY` | `sk_test_xxxxx` | All |
| `STRIPE_WEBHOOK_SECRET` | `whsec_xxxxx` | All |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | `pk_test_xxxxx` | All |
| `STRIPE_PRICE_STUDENT` | `price_xxxxx` | All |
| `STRIPE_PRICE_PRO` | `price_xxxxx` | All |
| `NEXT_PUBLIC_APP_URL` | `https://your-app.vercel.app` | All |

---

## Step 7: Update Stripe Webhook URL

After first deploy, Vercel gives you URL (e.g., `https://grant-writer.vercel.app`):

1. Stripe Dashboard → Developers → Webhooks
2. Click your endpoint → Edit
3. Update URL to: `https://grant-writer.vercel.app/api/stripe/webhook`
4. Save

---

## Step 8: Test Checklist

- [ ] Visit `https://your-app.vercel.app/auth/signup` → Create account
- [ ] Complete CV → Click "Save CV"
- [ ] Go to "Funder" tab → Select "NSF GRFP" → Paste requirements
- [ ] Click "Generate Application" → Wait 10-15 seconds
- [ ] Go to "Editor" tab → Review sections, edit if needed
- [ ] Click "Export DOCX" → File downloads
- [ ] Go to `/pricing` → Click "Upgrade to Student"
- [ ] Complete Stripe test checkout (use 4242 4242 4242 4242)
- [ ] Return to dashboard → Verify tier shows "Student"
- [ ] Generate another application → Should work (10/month limit)

---

## Troubleshooting

### Build Fails on Vercel
- Check build logs for missing env vars
- Ensure all 9 env vars are set in Vercel

### Auth Not Working
- Verify Supabase URL/Anon key are correct
- Check Auth → Providers → Email is enabled
- Check redirect URLs in Supabase match Vercel URL

### Stripe Webhook Fails
- Verify webhook secret matches
- Check Vercel function logs: `vercel logs your-deployment-url`
- Ensure webhook URL uses `https://` not `http://`

### AI Generation Fails
- Check OpenRouter key has credits
- Verify API key in Vercel env vars
- Check function logs for OpenRouter errors

### Supabase RLS Errors
- Run schema.sql completely
- Check policies exist on users/applications tables

---

## Local Development

```bash
cd /home/saikrishnareddy/grant-writer
cp .env.example .env.local
# Fill in .env.local with your keys
npm run dev
# Open http://localhost:3000
```

---

## Useful Commands

```bash
# View Vercel logs
vercel logs https://your-app.vercel.app

# Run Supabase locally (optional)
npx supabase start

# Type check
npm run build

# Lint
npm run lint
```

---

## Support

- Supabase Docs: https://supabase.com/docs
- Stripe Docs: https://stripe.com/docs
- Vercel Docs: https://vercel.com/docs
- OpenRouter Docs: https://openrouter.ai/docs
- Next.js Docs: https://nextjs.org/docs