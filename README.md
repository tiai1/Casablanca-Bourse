# TIAI Markets

**Professional stock portfolio analysis and management** — part of the [TIAI Solutions](https://www.tiaisolutions.pro) suite.

---

## Features

| Feature | Description |
|---|---|
| **Portfolio Tracker** | Multiple portfolios, real-time P&L, sector allocation |
| **Interactive Charts** | Line charts with SMA/EMA/Bollinger Bands, 1D–5Y timeframes |
| **Stock Screener** | Filter by market cap, P/E, sector, volume, and more |
| **News & Sentiment** | AI-tagged Bullish/Bearish/Neutral articles per ticker |
| **Market Movers** | Top gainers, losers, most active — refreshed every 5 min |
| **Watchlists** | Track tickers without committing to a portfolio |
| **Auth** | Email/password + Google OAuth via Supabase |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict) |
| Styling | Tailwind CSS + TIAI design tokens |
| Charts | Recharts (ComposedChart) |
| Database & Auth | Supabase (PostgreSQL + RLS + Auth) |
| Data: Quotes | yahoo-finance2 (Yahoo Finance) |
| Data: News | Alpha Vantage News Sentiment API |
| Server State | TanStack Query (React Query) |
| Notifications | Sonner |

---

## Project Structure

```
├── app/
│   ├── page.tsx                  # Landing page (public)
│   ├── login/page.tsx            # Sign in
│   ├── signup/page.tsx           # Sign up
│   ├── dashboard/page.tsx        # Main dashboard (protected)
│   ├── portfolio/
│   │   ├── page.tsx              # All portfolios list
│   │   ├── new/page.tsx          # Create portfolio
│   │   └── [id]/
│   │       ├── page.tsx          # Portfolio detail + holdings
│   │       └── transactions/     # Transaction history
│   ├── stock/[ticker]/page.tsx   # Stock detail + charts + news
│   ├── screener/page.tsx         # Stock screener
│   ├── watchlist/page.tsx        # Watchlist management
│   ├── settings/page.tsx         # Account settings
│   └── api/                      # Server-side API proxy routes
├── components/
│   ├── layout/SuiteHeader.tsx    # Shared TIAI nav header + AppShell
│   ├── charts/StockChart.tsx     # Interactive Recharts chart
│   ├── portfolio/                # Portfolio components
│   ├── stock/                    # Stock-related components
│   ├── settings/                 # Settings client
│   └── ui/                       # Reusable UI primitives
├── lib/
│   ├── theme.ts                  # TIAI design tokens
│   ├── utils.ts                  # Formatting utilities
│   ├── api/
│   │   ├── yahoo.ts              # Yahoo Finance server client
│   │   ├── alpha-vantage.ts      # Alpha Vantage server client
│   │   └── client.ts             # Browser API client
│   └── supabase/                 # Supabase client helpers
├── supabase/
│   └── migrations.sql            # Full DB schema + RLS policies
├── middleware.ts                  # Next.js auth middleware
└── .env.example                   # Environment variable template
```

---

## Setup

### 1. Clone & install

```bash
git clone <your-repo>
cd tiai-markets
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
# Fill in your values
```

### 3. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Copy your **Project URL** and **anon key** from Settings → API
3. Copy the **service role key** (server-side only — keep secret)
4. Run the SQL in `supabase/migrations.sql` in the Supabase SQL editor

### 4. (Optional) Enable Google OAuth

In Supabase dashboard → Authentication → Providers → Google:
- Enable Google and add your OAuth credentials
- Add the callback URL `https://your-project.supabase.co/auth/v1/callback` to Google Cloud Console

### 5. Get an Alpha Vantage API key (free)

Visit [alphavantage.co](https://www.alphavantage.co/support/#api-key) for a free key (25 req/day).

### 6. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | ✅ | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | ✅ | Supabase anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | ✅ | Supabase service role key |
| `ALPHA_VANTAGE_API_KEY` | Optional | News sentiment & market movers |
| `NEXT_PUBLIC_SUITE_URL` | Optional | Suite home URL |

---

## Design Tokens (`lib/theme.ts`)

```ts
colors: {
  background:    '#18181b',   // page background
  surface:       '#222228',   // card background
  border:        '#2e2e38',   // dividers
  primary:       '#3B4FE0',   // TIAI brand blue
  positive:      '#22c55e',   // gains
  negative:      '#ef4444',   // losses
}
```

---

## Database Schema

See `supabase/migrations.sql` for the complete schema with RLS policies:
- `portfolios` — user portfolios
- `holdings` — individual stock positions
- `transactions` — BUY/SELL log
- `watchlists` + `watchlist_items` — watchlist management

---

## API Routes

All routes proxy to external APIs with server-side caching:

| Route | Cache | Description |
|---|---|---|
| `/api/stock/quote?ticker=` | 60s | Live price & quote data |
| `/api/stock/history?ticker=&range=` | 5min | OHLCV history |
| `/api/stock/search?q=` | — | Ticker autocomplete |
| `/api/stock/profile?ticker=` | 30min | Company overview |
| `/api/news?ticker=` | 15min | News with sentiment |
| `/api/market/movers` | 5min | Top gainers/losers/active |

---

## Deployment

### Vercel

1. Push to GitHub
2. Import in [vercel.com](https://vercel.com)
3. Add environment variables in the Vercel dashboard
4. Deploy

---

*TIAI Markets is part of the [TIAI Solutions](https://www.tiaisolutions.pro) suite.*
