'use client'

import { useQuery } from '@tanstack/react-query'
import { stockApi } from '@/lib/api/client'
import { StockChart } from '@/components/charts/StockChart'
import { NewsFeed } from '@/components/stock/NewsFeed'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatPercent, formatLargeNumber } from '@/lib/utils'
import { ExternalLink, Globe, Users, Building2 } from 'lucide-react'
import Link from 'next/link'

interface Portfolio {
  id: string
  name: string
}

interface StockDetailClientProps {
  ticker: string
  portfolios: Portfolio[]
  isAuthenticated: boolean
}

export function StockDetailClient({
  ticker,
  portfolios,
  isAuthenticated,
}: StockDetailClientProps) {
  const { data: quote, isLoading: quoteLoading } = useQuery({
    queryKey: ['quote', ticker],
    queryFn: () => stockApi.getQuote(ticker),
    staleTime: 60 * 1000,
  })

  const { data: profile, isLoading: profileLoading } = useQuery({
    queryKey: ['profile', ticker],
    queryFn: () => stockApi.getProfile(ticker),
    staleTime: 30 * 60 * 1000,
  })

  const isPositive = (quote?.changePercent ?? 0) >= 0
  const changeColor = isPositive ? '#22c55e' : '#ef4444'

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        {quoteLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-8 w-48" style={{ backgroundColor: '#2a2a32' }} />
            <Skeleton className="h-10 w-64" style={{ backgroundColor: '#2a2a32' }} />
          </div>
        ) : quote ? (
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-2xl font-bold text-white">{quote.ticker}</span>
                  <span className="text-secondary text-base">{quote.exchange}</span>
                </div>
                <h1 className="text-lg font-semibold text-white">{quote.name}</h1>
                {quote.sector && (
                  <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
                    {quote.sector} · {quote.industry}
                  </p>
                )}
              </div>

              <div className="text-right">
                <div className="font-mono text-3xl font-bold text-white">
                  {formatCurrency(quote.price, quote.currency)}
                </div>
                <div className="font-mono text-base font-medium mt-0.5" style={{ color: changeColor }}>
                  {isPositive ? '+' : ''}
                  {formatCurrency(quote.change, quote.currency)} ({formatPercent(quote.changePercent)})
                </div>
              </div>
            </div>
          </div>
        ) : (
          <p className="text-red-400">Failed to load quote for {ticker}</p>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Chart column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Chart */}
          <div
            className="rounded-xl border p-4"
            style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
          >
            <StockChart ticker={ticker} currentPrice={quote?.price} />
          </div>

          {/* Key stats */}
          {quote && (
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h2 className="text-base font-semibold text-white mb-3">Key Statistics</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { label: 'Market Cap', value: quote.marketCap ? formatLargeNumber(quote.marketCap) : '—' },
                  { label: 'P/E Ratio', value: quote.peRatio?.toFixed(2) ?? '—' },
                  { label: 'EPS', value: quote.eps ? formatCurrency(quote.eps) : '—' },
                  { label: 'Dividend Yield', value: quote.dividendYield ? `${quote.dividendYield.toFixed(2)}%` : '—' },
                  { label: '52W High', value: quote.week52High ? formatCurrency(quote.week52High) : '—' },
                  { label: '52W Low', value: quote.week52Low ? formatCurrency(quote.week52Low) : '—' },
                  { label: 'Volume', value: formatLargeNumber(quote.volume) },
                  { label: 'Avg Volume', value: formatLargeNumber(quote.avgVolume) },
                  { label: 'Beta', value: quote.beta?.toFixed(2) ?? '—' },
                  { label: 'Open', value: formatCurrency(quote.open) },
                  { label: "Day's High", value: formatCurrency(quote.high) },
                  { label: "Day's Low", value: formatCurrency(quote.low) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-lg p-2.5"
                    style={{ backgroundColor: '#18181b' }}
                  >
                    <p className="text-xs mb-0.5" style={{ color: '#9ca3af' }}>{stat.label}</p>
                    <p className="font-mono text-sm font-semibold text-white">{stat.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Company overview */}
          {profile && profile.description && (
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h2 className="text-base font-semibold text-white mb-3">About {quote?.name}</h2>
              <p className="text-sm leading-relaxed" style={{ color: '#9ca3af' }}>
                {profile.description}
              </p>
              <div className="mt-3 flex flex-wrap gap-4">
                {profile.employees && (
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: '#9ca3af' }}>
                    <Users className="h-3.5 w-3.5" />
                    {profile.employees.toLocaleString()} employees
                  </div>
                )}
                {profile.city && (
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: '#9ca3af' }}>
                    <Building2 className="h-3.5 w-3.5" />
                    {profile.city}, {profile.country}
                  </div>
                )}
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 text-xs hover:text-primary transition-colors"
                    style={{ color: '#3B4FE0' }}
                  >
                    <Globe className="h-3.5 w-3.5" />
                    {profile.website.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          )}

          {/* News */}
          <div>
            <h2 className="text-base font-semibold text-white mb-3">News</h2>
            <NewsFeed ticker={ticker} limit={6} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Add to portfolio */}
          {isAuthenticated && portfolios.length > 0 && (
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h3 className="text-sm font-semibold text-white mb-2">Add to Portfolio</h3>
              <div className="space-y-1.5">
                {portfolios.map((p) => (
                  <Link
                    key={p.id}
                    href={`/portfolio/${p.id}?add=${ticker}`}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors hover:bg-surface-hover"
                    style={{ backgroundColor: '#18181b' }}
                  >
                    <span className="text-white">{p.name}</span>
                    <span className="text-xs" style={{ color: '#3B4FE0' }}>+ Add</span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {!isAuthenticated && (
            <div
              className="rounded-xl border p-4 text-center"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <p className="text-sm mb-3" style={{ color: '#9ca3af' }}>
                Sign in to add {ticker} to your portfolio
              </p>
              <Link href="/login">
                <button
                  className="w-full py-2 px-4 rounded-lg text-sm font-semibold text-white"
                  style={{ backgroundColor: '#3B4FE0' }}
                >
                  Sign in
                </button>
              </Link>
            </div>
          )}

          {/* Previous close */}
          {quote && (
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h3 className="text-sm font-semibold text-white mb-3">Trading Info</h3>
              <div className="space-y-2">
                {[
                  { label: 'Prev. Close', value: formatCurrency(quote.previousClose) },
                  { label: 'Open', value: formatCurrency(quote.open) },
                  { label: 'Bid/Ask', value: `${formatCurrency(quote.low)} / ${formatCurrency(quote.high)}` },
                  { label: 'Volume', value: formatLargeNumber(quote.volume) },
                  { label: 'Currency', value: quote.currency },
                ].map((item) => (
                  <div key={item.label} className="flex justify-between text-sm">
                    <span style={{ color: '#9ca3af' }}>{item.label}</span>
                    <span className="font-mono text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
