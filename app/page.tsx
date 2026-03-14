import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import {
  TrendingUp,
  BarChart2,
  Search,
  Bell,
  Shield,
  Zap,
  ArrowRight,
  ExternalLink,
} from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: '#18181b' }}>
      {/* Nav */}
      <header
        className="sticky top-0 z-50 border-b"
        style={{
          backgroundColor: 'rgba(24,24,27,0.95)',
          borderColor: '#2e2e38',
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <TIAILogoSvg />
            <div>
              <div className="text-sm font-bold" style={{ color: '#3B4FE0' }}>
                TIAI Solutions
              </div>
              <div className="text-xs -mt-0.5" style={{ color: '#9ca3af' }}>
                TIAI Markets
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="https://www.tiaisolutions.pro"
              className="hidden sm:flex items-center gap-1 text-xs transition-colors"
              style={{ color: '#9ca3af' }}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink className="h-3 w-3" />
              Suite
            </Link>
            <Link
              href="/login"
              className="text-sm transition-colors px-3 py-1.5"
              style={{ color: '#9ca3af' }}
            >
              Log in
            </Link>
            <Link
              href="/signup"
              className="text-sm font-semibold text-white px-4 py-2 rounded-lg transition-colors"
              style={{ backgroundColor: '#3B4FE0' }}
            >
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="px-4 pt-24 pb-20 text-center">
        <div className="mx-auto max-w-4xl">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold mb-6 border"
            style={{ backgroundColor: '#1e2a6e', borderColor: '#3B4FE0', color: '#3B4FE0' }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full animate-pulse inline-block"
              style={{ backgroundColor: '#3B4FE0' }}
            />
            Part of the TIAI Solutions Suite · Live
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            Professional portfolio
            <br />
            <span style={{ color: '#3B4FE0' }}>analysis &amp; tracking</span>
          </h1>
          <p className="text-lg max-w-2xl mx-auto mb-10 leading-relaxed" style={{ color: '#9ca3af' }}>
            Track your investments, analyze stocks with real-time data, screen opportunities,
            and stay ahead with market insights — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/signup"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-base font-semibold text-white transition-colors"
              style={{ backgroundColor: '#3B4FE0' }}
            >
              Start for free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/screener"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-base font-medium border transition-colors"
              style={{ borderColor: '#2e2e38', color: '#9ca3af' }}
            >
              Try the screener
            </Link>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-2xl sm:text-3xl font-bold text-white mb-12">
            Everything you need to trade smarter
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f) => (
              <FeatureCard key={f.title} {...f} />
            ))}
          </div>
        </div>
      </section>

      {/* App card — TIAI Nexus style */}
      <section className="px-4 pb-24">
        <div className="mx-auto max-w-4xl">
          <div
            className="rounded-2xl border p-8 sm:p-12 text-center"
            style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
          >
            <div
              className="w-16 h-16 rounded-xl flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#3B4FE0' }}
            >
              <TrendingUp className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
              Ready to take control of your investments?
            </h2>
            <p className="mb-8 max-w-xl mx-auto" style={{ color: '#9ca3af' }}>
              Join the TIAI Solutions suite and get access to TIAI Markets plus all our
              professional-grade tools.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-base font-semibold text-white transition-colors"
                style={{ backgroundColor: '#3B4FE0' }}
              >
                Create free account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="https://www.tiaisolutions.pro"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-base font-medium border transition-colors"
                style={{ borderColor: '#2e2e38', color: '#9ca3af' }}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-4 w-4" />
                View full suite
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 px-4 text-center" style={{ borderColor: '#2e2e38' }}>
        <p className="text-sm" style={{ color: '#6b7280' }}>
          © {new Date().getFullYear()} TIAI Solutions. All rights reserved.{' '}
          <Link
            href="https://www.tiaisolutions.pro"
            className="hover:text-gray-300 transition-colors"
            target="_blank"
          >
            tiaisolutions.pro
          </Link>
        </p>
      </footer>
    </div>
  )
}

const features = [
  {
    icon: <BarChart2 className="h-5 w-5 text-white" />,
    title: 'Portfolio Tracker',
    description:
      'Track multiple portfolios with real-time P&L, sector allocation, and performance charts vs S&P 500.',
  },
  {
    icon: <TrendingUp className="h-5 w-5 text-white" />,
    title: 'Interactive Charts',
    description:
      'Candlestick charts with SMA, EMA, Bollinger Bands, and volume — from 1D to 5Y timeframes.',
  },
  {
    icon: <Search className="h-5 w-5 text-white" />,
    title: 'Stock Screener',
    description:
      'Filter by market cap, P/E ratio, sector, country, 52-week proximity, volume, and more.',
  },
  {
    icon: <Bell className="h-5 w-5 text-white" />,
    title: 'News & Sentiment',
    description:
      'Real-time news with AI-powered sentiment analysis. Bullish, Bearish, or Neutral for every article.',
  },
  {
    icon: <Zap className="h-5 w-5 text-white" />,
    title: 'Market Movers',
    description:
      'Top gainers, losers, and most active stocks updated every 5 minutes on your dashboard.',
  },
  {
    icon: <Shield className="h-5 w-5 text-white" />,
    title: 'Secure & Private',
    description:
      'Your portfolio data is encrypted and isolated. Row-level security ensures only you can see your data.',
  },
]

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode
  title: string
  description: string
}) {
  return (
    <div
      className="rounded-xl border p-5 transition-colors hover:border-primary/40"
      style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
    >
      <div
        className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
        style={{ backgroundColor: '#3B4FE0' }}
      >
        {icon}
      </div>
      <h3 className="font-semibold text-white mb-1.5">{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: '#9ca3af' }}>
        {description}
      </p>
    </div>
  )
}

function TIAILogoSvg() {
  return (
    <svg
      width="36"
      height="36"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="36" height="36" rx="8" fill="#18181b" />
      <rect width="36" height="36" rx="8" fill="#3B4FE0" fillOpacity="0.15" />
      <path d="M8 10H28V14H20V26H16V14H8V10Z" fill="#3B4FE0" />
      <path
        d="M22 16L27 21L24 21L24 26L20 26L20 21L17 21L22 16Z"
        fill="#3B4FE0"
        fillOpacity="0.7"
      />
    </svg>
  )
}
