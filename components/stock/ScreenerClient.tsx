'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { stockApi, type StockQuote } from '@/lib/api/client'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { formatCurrency, formatPercent, formatLargeNumber } from '@/lib/utils'
import Link from 'next/link'
import { Search, TrendingUp, TrendingDown, Plus, Star } from 'lucide-react'
import { useDebounce } from '@/lib/hooks/useDebounce'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface Portfolio {
  id: string
  name: string
}

interface ScreenerClientProps {
  portfolios: Portfolio[]
  isAuthenticated: boolean
}

// Popular default tickers to show as a starting list
const DEFAULT_TICKERS = [
  'AAPL', 'MSFT', 'GOOGL', 'AMZN', 'NVDA', 'META', 'TSLA', 'BRK-B',
  'JPM', 'V', 'UNH', 'XOM', 'JNJ', 'WMT', 'MA',
]

export function ScreenerClient({ portfolios, isAuthenticated }: ScreenerClientProps) {
  const [query, setQuery] = useState('')
  const [selectedTickers, setSelectedTickers] = useState<string[]>(DEFAULT_TICKERS.slice(0, 10))
  const [sortKey, setSortKey] = useState<string>('marketCap')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const debouncedQuery = useDebounce(query, 300)
  const supabase = createClient()
  const router = useRouter()

  const { data: searchResults, isLoading: searchLoading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: () => stockApi.search(debouncedQuery),
    enabled: debouncedQuery.trim().length >= 1,
    staleTime: 30 * 1000,
  })

  // Show search results when typing
  const displayTickers = debouncedQuery.trim()
    ? (searchResults?.map((r) => r.ticker) ?? [])
    : selectedTickers

  const quoteQueries = useQuery({
    queryKey: ['screener-quotes', displayTickers.join(',')],
    queryFn: async () => {
      const results = await Promise.allSettled(
        displayTickers.map((t) => stockApi.getQuote(t))
      )
      return results
        .filter((r): r is PromiseFulfilledResult<StockQuote> => r.status === 'fulfilled')
        .map((r) => r.value)
    },
    enabled: displayTickers.length > 0,
    staleTime: 60 * 1000,
  })

  function handleSort(key: string) {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
  }

  const sortedQuotes = quoteQueries.data
    ? [...quoteQueries.data].sort((a, b) => {
        const aVal = (a as unknown as Record<string, unknown>)[sortKey] as number | null
        const bVal = (b as unknown as Record<string, unknown>)[sortKey] as number | null
        if (aVal == null && bVal == null) return 0
        if (aVal == null) return 1
        if (bVal == null) return -1
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal
      })
    : []

  async function addToWatchlist(ticker: string) {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }
    const { data: watchlists } = await supabase
      .from('watchlists')
      .select('id')
      .limit(1)

    if (!watchlists?.length) {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: wl } = await supabase
        .from('watchlists')
        .insert({ user_id: user!.id, name: 'My Watchlist' })
        .select('id')
        .single()
      if (wl) {
        await supabase.from('watchlist_items').insert({ watchlist_id: wl.id, ticker })
        toast.success(`${ticker} added to watchlist`)
      }
    } else {
      await supabase.from('watchlist_items').insert({
        watchlist_id: watchlists[0].id,
        ticker,
      })
      toast.success(`${ticker} added to watchlist`)
    }
  }

  function SortIcon({ col }: { col: string }) {
    if (sortKey !== col) return <span className="opacity-30">↕</span>
    return <span style={{ color: '#3B4FE0' }}>{sortDir === 'asc' ? '↑' : '↓'}</span>
  }

  return (
    <div>
      {/* Search */}
      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: '#9ca3af' }} />
        <Input
          placeholder="Search ticker or company name…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Results */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#2e2e38' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: '#1a1a20', borderBottom: '1px solid #2e2e38' }}>
                <th className="text-left px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('ticker')}>
                  Ticker <SortIcon col="ticker" />
                </th>
                <th className="text-left px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Name</th>
                <th className="text-right px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('price')}>
                  Price <SortIcon col="price" />
                </th>
                <th className="text-right px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('changePercent')}>
                  Change % <SortIcon col="changePercent" />
                </th>
                <th className="text-right px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('marketCap')}>
                  Market Cap <SortIcon col="marketCap" />
                </th>
                <th className="text-right px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('peRatio')}>
                  P/E <SortIcon col="peRatio" />
                </th>
                <th className="text-right px-4 py-3 font-medium cursor-pointer hover:text-white transition-colors" style={{ color: '#9ca3af' }} onClick={() => handleSort('volume')}>
                  Volume <SortIcon col="volume" />
                </th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {quoteQueries.isLoading || searchLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-t" style={{ borderColor: '#2e2e38' }}>
                    {Array.from({ length: 8 }).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <Skeleton className="h-4" style={{ backgroundColor: '#2a2a32' }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : sortedQuotes.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-sm" style={{ color: '#9ca3af' }}>
                    {debouncedQuery ? 'No results found.' : 'Loading...'}
                  </td>
                </tr>
              ) : (
                sortedQuotes.map((q) => (
                  <tr
                    key={q.ticker}
                    className="border-t hover:bg-surface-hover transition-colors"
                    style={{ borderColor: '#2e2e38' }}
                  >
                    <td className="px-4 py-3">
                      <Link
                        href={`/stock/${q.ticker}`}
                        className="font-mono font-semibold text-white hover:text-primary transition-colors"
                      >
                        {q.ticker}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-white max-w-[160px] truncate" style={{ color: '#9ca3af' }}>
                      {q.name}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {formatCurrency(q.price)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className="inline-flex items-center gap-1 font-mono text-sm font-medium"
                        style={{ color: q.changePercent >= 0 ? '#22c55e' : '#ef4444' }}
                      >
                        {q.changePercent >= 0 ? (
                          <TrendingUp className="h-3.5 w-3.5" />
                        ) : (
                          <TrendingDown className="h-3.5 w-3.5" />
                        )}
                        {formatPercent(q.changePercent)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono" style={{ color: '#9ca3af' }}>
                      {q.marketCap ? formatLargeNumber(q.marketCap) : '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono" style={{ color: '#9ca3af' }}>
                      {q.peRatio?.toFixed(1) ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-right font-mono" style={{ color: '#9ca3af' }}>
                      {formatLargeNumber(q.volume)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5 justify-end">
                        <button
                          onClick={() => addToWatchlist(q.ticker)}
                          className="p-1.5 rounded-md transition-colors hover:bg-surface-hover"
                          title="Add to watchlist"
                        >
                          <Star className="h-3.5 w-3.5" style={{ color: '#9ca3af' }} />
                        </button>
                        {portfolios.length > 0 && (
                          <Link href={`/stock/${q.ticker}`}>
                            <button
                              className="p-1.5 rounded-md transition-colors hover:bg-surface-hover"
                              title="View stock"
                            >
                              <Plus className="h-3.5 w-3.5" style={{ color: '#3B4FE0' }} />
                            </button>
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs mt-3 text-center" style={{ color: '#6b7280' }}>
        Data provided by Yahoo Finance. Prices may be delayed up to 15 minutes.
      </p>
    </div>
  )
}
