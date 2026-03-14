'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { stockApi } from '@/lib/api/client'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatCurrency, formatPercent } from '@/lib/utils'
import Link from 'next/link'
import { Plus, Trash2, Star, Search } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { useDebounce } from '@/lib/hooks/useDebounce'

interface WatchlistItem {
  id: string
  ticker: string
  added_at: string
}

interface Watchlist {
  id: string
  name: string
  created_at: string
  watchlist_items: WatchlistItem[]
}

interface WatchlistClientProps {
  watchlists: Watchlist[]
  userId: string
}

export function WatchlistClient({ watchlists: initialWatchlists, userId }: WatchlistClientProps) {
  const [watchlists, setWatchlists] = useState(initialWatchlists)
  const [newListName, setNewListName] = useState('')
  const [addTickerSearch, setAddTickerSearch] = useState<Record<string, string>>({})
  const supabase = createClient()
  const router = useRouter()

  async function createWatchlist() {
    if (!newListName.trim()) return
    const { data, error } = await supabase
      .from('watchlists')
      .insert({ user_id: userId, name: newListName.trim() })
      .select('id, name, created_at')
      .single()

    if (error) {
      toast.error('Failed to create watchlist')
      return
    }

    setWatchlists((prev) => [...prev, { ...data, watchlist_items: [] }])
    setNewListName('')
    toast.success('Watchlist created')
  }

  async function deleteWatchlist(id: string) {
    const { error } = await supabase.from('watchlists').delete().eq('id', id)
    if (error) {
      toast.error('Failed to delete watchlist')
      return
    }
    setWatchlists((prev) => prev.filter((w) => w.id !== id))
    toast.success('Watchlist deleted')
  }

  async function removeTicker(watchlistId: string, itemId: string, ticker: string) {
    const { error } = await supabase.from('watchlist_items').delete().eq('id', itemId)
    if (error) {
      toast.error('Failed to remove ticker')
      return
    }
    setWatchlists((prev) =>
      prev.map((w) =>
        w.id === watchlistId
          ? { ...w, watchlist_items: w.watchlist_items.filter((i) => i.id !== itemId) }
          : w
      )
    )
    toast.success(`${ticker} removed`)
  }

  async function addTicker(watchlistId: string, ticker: string) {
    const { data, error } = await supabase
      .from('watchlist_items')
      .insert({ watchlist_id: watchlistId, ticker: ticker.toUpperCase() })
      .select('id, ticker, added_at')
      .single()

    if (error) {
      if (error.code === '23505') {
        toast.info(`${ticker} is already in this watchlist`)
      } else {
        toast.error('Failed to add ticker')
      }
      return
    }

    setWatchlists((prev) =>
      prev.map((w) =>
        w.id === watchlistId
          ? { ...w, watchlist_items: [...w.watchlist_items, data] }
          : w
      )
    )
    setAddTickerSearch((prev) => ({ ...prev, [watchlistId]: '' }))
    toast.success(`${ticker} added`)
  }

  if (watchlists.length === 0) {
    return (
      <div>
        <div
          className="rounded-xl border border-dashed p-12 text-center mb-6"
          style={{ borderColor: '#2e2e38' }}
        >
          <Star className="h-12 w-12 mx-auto mb-3" style={{ color: '#9ca3af' }} />
          <h2 className="text-lg font-semibold text-white mb-2">No watchlists yet</h2>
          <p className="text-sm mb-6" style={{ color: '#9ca3af' }}>
            Create a watchlist to track stocks you&apos;re interested in.
          </p>
        </div>
        <CreateWatchlistForm
          value={newListName}
          onChange={setNewListName}
          onCreate={createWatchlist}
        />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Create new watchlist */}
      <CreateWatchlistForm
        value={newListName}
        onChange={setNewListName}
        onCreate={createWatchlist}
      />

      {watchlists.map((wl) => (
        <WatchlistCard
          key={wl.id}
          watchlist={wl}
          onDelete={() => deleteWatchlist(wl.id)}
          onRemoveTicker={removeTicker}
          onAddTicker={addTicker}
          searchValue={addTickerSearch[wl.id] ?? ''}
          onSearchChange={(v) => setAddTickerSearch((prev) => ({ ...prev, [wl.id]: v }))}
        />
      ))}
    </div>
  )
}

function CreateWatchlistForm({
  value,
  onChange,
  onCreate,
}: {
  value: string
  onChange: (v: string) => void
  onCreate: () => void
}) {
  return (
    <div
      className="rounded-xl border p-4 flex items-center gap-3"
      style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
    >
      <Input
        placeholder="New watchlist name…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onCreate()}
        className="max-w-sm"
      />
      <Button onClick={onCreate} disabled={!value.trim()} size="sm">
        <Plus className="h-4 w-4" />
        Create
      </Button>
    </div>
  )
}

function WatchlistCard({
  watchlist,
  onDelete,
  onRemoveTicker,
  onAddTicker,
  searchValue,
  onSearchChange,
}: {
  watchlist: Watchlist
  onDelete: () => void
  onRemoveTicker: (wlId: string, itemId: string, ticker: string) => void
  onAddTicker: (wlId: string, ticker: string) => void
  searchValue: string
  onSearchChange: (v: string) => void
}) {
  const debounced = useDebounce(searchValue, 300)

  const { data: searchResults } = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => stockApi.search(debounced),
    enabled: debounced.length >= 1,
    staleTime: 30 * 1000,
  })

  const tickers = watchlist.watchlist_items.map((i) => i.ticker)

  const quoteQueries = useQuery({
    queryKey: ['watchlist-quotes', tickers.join(',')],
    queryFn: async () => {
      if (!tickers.length) return []
      const results = await Promise.allSettled(tickers.map((t) => stockApi.getQuote(t)))
      return results
        .filter((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof stockApi.getQuote>>> =>
          r.status === 'fulfilled'
        )
        .map((r) => r.value)
    },
    enabled: tickers.length > 0,
    staleTime: 60 * 1000,
  })

  const quoteMap = new Map(quoteQueries.data?.map((q) => [q.ticker, q]) ?? [])

  return (
    <div
      className="rounded-xl border"
      style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#2e2e38' }}>
        <h2 className="font-semibold text-white">{watchlist.name}</h2>
        <button
          onClick={onDelete}
          className="text-secondary hover:text-negative transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {/* Add ticker */}
      <div className="p-3 border-b relative" style={{ borderColor: '#2e2e38' }}>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: '#9ca3af' }} />
          <Input
            placeholder="Add ticker…"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-8 h-8 text-xs"
          />
        </div>
        {searchResults && searchResults.length > 0 && searchValue && (
          <div
            className="absolute left-3 right-3 z-10 rounded-lg border shadow-lg overflow-hidden"
            style={{ backgroundColor: '#222228', borderColor: '#2e2e38', top: '100%' }}
          >
            {searchResults.slice(0, 5).map((r) => (
              <button
                key={r.ticker}
                onClick={() => onAddTicker(watchlist.id, r.ticker)}
                className="w-full px-3 py-2 text-left text-xs hover:bg-surface-hover transition-colors flex items-center justify-between"
              >
                <span className="font-mono font-semibold text-white">{r.ticker}</span>
                <span className="text-secondary truncate ml-2">{r.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Items */}
      {watchlist.watchlist_items.length === 0 ? (
        <div className="px-4 py-6 text-center text-sm" style={{ color: '#9ca3af' }}>
          Search above to add tickers
        </div>
      ) : (
        <div>
          {watchlist.watchlist_items.map((item) => {
            const quote = quoteMap.get(item.ticker)
            const isPos = (quote?.changePercent ?? 0) >= 0

            return (
              <div
                key={item.id}
                className="flex items-center justify-between px-4 py-3 border-t hover:bg-surface-hover transition-colors"
                style={{ borderColor: '#2e2e38' }}
              >
                <Link
                  href={`/stock/${item.ticker}`}
                  className="flex-1"
                >
                  <span className="font-mono font-semibold text-white hover:text-primary transition-colors">
                    {item.ticker}
                  </span>
                  {quote && (
                    <span className="text-xs ml-2" style={{ color: '#9ca3af' }}>
                      {quote.name}
                    </span>
                  )}
                </Link>
                <div className="flex items-center gap-3">
                  {quoteQueries.isLoading ? (
                    <Skeleton className="h-4 w-20" style={{ backgroundColor: '#2a2a32' }} />
                  ) : quote ? (
                    <div className="text-right">
                      <div className="font-mono text-sm text-white">
                        {formatCurrency(quote.price)}
                      </div>
                      <div
                        className="font-mono text-xs"
                        style={{ color: isPos ? '#22c55e' : '#ef4444' }}
                      >
                        {formatPercent(quote.changePercent)}
                      </div>
                    </div>
                  ) : null}
                  <button
                    onClick={() => onRemoveTicker(watchlist.id, item.id, item.ticker)}
                    className="text-secondary hover:text-negative transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
