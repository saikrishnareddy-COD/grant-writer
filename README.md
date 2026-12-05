# GrantWriter - AI-Powered Grant Applications

Transform your CV into winning grant applications in minutes. Specialized for NSF GRFP, NIH F31, Fulbright, and university internal grants.

## Features

- **CV Parsing**: Upload PDF/DOCX/TXT → auto-extract education, publications, experience, skills
- **Funder Templates**: Pre-configured for NSF GRFP, NIH F31, Fulbright, University Internal + custom funders
- **AI Generation**: Section-by-section generation with funder-specific prompts and review criteria
- **Word Count Tracking**: Real-time counters per section with funder limits
- **DOCX Export**: Formatted export ready for submission
- **Subscription Tiers**: Free (1/mo), Student ($30/mo), Pro ($50/mo)
- **Secure**: Your data encrypted, never used for training

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Database/Auth**: Supabase (PostgreSQL + Auth)
- **AI**: OpenRouter (Claude 3.5 Sonnet / Gemini 1.5 Pro)
- **Payments**: Stripe
- **Styling**: Tailwind CSS + Radix UI
- **Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Supabase account
- OpenRouter API key
- Stripe account (for payments)

### 1. Clone and Install

```bash
cd grant-writer
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anon key
- `OPENROUTER_API_KEY` - OpenRouter API key (get from openrouter.ai)
- `STRIPE_SECRET_KEY` - Stripe secret key (sk_test_...)
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret (whsec_...)
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` - Stripe publishable key (pk_test_...)
- `STRIPE_PRICE_STUDENT` - Stripe price ID for Student tier
- `STRIPE_PRICE_PRO` - Stripe price ID for Pro tier
- `NEXT_PUBLIC_APP_URL` - Your app URL (http://localhost:3000 for dev)

### 3. Supabase Setup

1. Create a new Supabase project
2. Go to SQL Editor and run the schema from `src/lib/supabase/schema.sql`
3. Run the migration from `supabase/migrations/001_add_increment_function.sql`
4. Enable Email auth provider in Authentication settings
5. (Optional) Enable GitHub/Google OAuth providers

### 4. Stripe Setup

1. Create Stripe account
2. Create two recurring prices:
   - Student: $30/month
   - Pro: $50/month
3. Copy price IDs to env vars
4. Set up webhook endpoint: `https://your-domain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`

### 5. OpenRouter Setup

1. Sign up at openrouter.ai
2. Create API key
3. Add credits (Claude 3.5 Sonnet ~$3/1M tokens)

### 6. Run Development Server

```bash
npm run dev
```

Open http://localhost:3000

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── generate/route.ts      # AI generation endpoint
│   │   ├── upload/route.ts        # CV parsing endpoint
│   │   ├── stripe/
│   │   │   ├── checkout/route.ts  # Stripe checkout session
│   │   │   └── webhook/route.ts   # Stripe webhook handler
│   │   └── waitlist/route.ts      # Waitlist signup
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── signup/page.tsx
│   │   └── callback/page.tsx
│   ├── dashboard/page.tsx         # Main dashboard
│   ├── pricing/page.tsx
│   ├── settings/page.tsx
│   └── page.tsx                   # Landing page
├── components/
│   ├── ui/                        # Base UI components
│   ├── forms/                     # Form components
│   └── dashboard/                 # Dashboard-specific components
├── lib/
│   ├── supabase/
│   │   ├── client.ts              # Browser client
│   │   ├── server.ts              # Server client
│   │   └── schema.sql             # Database schema
│   ├── ai-generator.ts            # AI generation logic
│   ├── cv-parser.ts               # CV parsing (PDF/DOCX)
│   ├── docx-export.ts             # DOCX export
│   └── utils.ts                   # Utilities
├── types/
│   └── index.ts                   # TypeScript types
└── middleware.ts                  # Auth middleware
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Environment Variables for Production

Make sure to update:
- `NEXT_PUBLIC_APP_URL` - Your production URL
- Stripe webhook URL in Stripe Dashboard

## Database Schema

Key tables:
- `users` - Extended profile with tier, usage tracking, Stripe IDs
- `applications` - Generated applications with content and metadata
- `waitlist` - Email capture for pre-launch

Row Level Security (RLS) enabled on all tables.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/generate` | Generate grant application |
| POST | `/api/upload` | Parse uploaded CV |
| POST | `/api/stripe/checkout` | Create checkout session |
| POST | `/api/stripe/webhook` | Handle Stripe events |
| POST | `/api/waitlist` | Join waitlist |

## Customization

### Adding New Funders

Edit `src/types/index.ts` and add to `FUNDERS` array:

```typescript
{
  id: "new-funder",
  name: "New Funder Name",
  description: "Description",
  deadline: "Annual date",
  max_words: { section1: 1000, section2: 2000 },
  review_criteria: ["Criterion 1", "Criterion 2"],
  required_sections: ["section1", "section2"],
  template_prompt: "Specialized prompt for this funder...",
}
```

### Modifying AI Prompts

Edit `src/lib/ai-generator.ts`:
- `buildSystemPrompt()` - Main system prompt
- `buildSectionPrompts()` - Per-section prompts

## Free Tier Limits

| Resource | Free | Student | Pro |
|----------|------|---------|-----|
| Applications/month | 1 | 10 | Unlimited |
| Funders | 2 | All | All |
| DOCX Export | ❌ | ✅ | ✅ |
| Team Seats | ❌ | ❌ | 3 |

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Run `npm run lint` and `npm run build`
5. Submit PR

## License

MIT License - feel free to use for your own projects.

## Support

- Email: support@grantwriter.ai
- Issues: GitHub Issues
- Docs: /docs (coming soon)