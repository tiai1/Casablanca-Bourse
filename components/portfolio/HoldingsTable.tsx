'use client'

import { useQueries } from '@tanstack/react-query'
import { stockApi } from '@/lib/api/client'
import { formatCurrency, formatPercent, formatLargeNumber } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import Link from 'next/link'
import { Trash2, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'

interface Holding {
  id: string
  ticker: string
  company_name: string | null
  quantity: number
  average_buy_price: number
}

interface HoldingsTableProps {
  holdings: Holding[]
  portfolioId: string
}

export function HoldingsTable({ holdings, portfolioId }: HoldingsTableProps) {
  const supabase = createClient()
  const router = useRouter()

  const quoteQueries = useQueries({
    queries: holdings.map((h) => ({
      queryKey: ['quote', h.ticker],
      queryFn: () => stockApi.getQuote(h.ticker),
      staleTime: 60 * 1000,
    })),
  })

  async function deleteHolding(holdingId: string, ticker: string) {
    const { error } = await supabase.from('holdings').delete().eq('id', holdingId)
    if (error) {
      toast.error('Failed to remove holding')
      return
    }
    toast.success(`${ticker} removed`)
    router.refresh()
  }

  if (holdings.length === 0) {
    return (
      <div
        className="rounded-xl border p-8 text-center"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <p className="text-sm" style={{ color: '#9ca3af' }}>
          No holdings yet. Add your first holding to get started.
        </p>
      </div>
    )
  }

  let totalValue = 0
  let totalCost = 0

  const rows = holdings.map((h, i) => {
    const query = quoteQueries[i]
    const quote = query.data
    const isLoading = query.isLoading

    const cost = h.quantity * h.average_buy_price
    const currentValue = quote ? h.quantity * quote.price : null
    const pnl = currentValue !== null ? currentValue - cost : null
    const pnlPct = pnl !== null ? (pnl / cost) * 100 : null

    if (currentValue !== null) totalValue += currentValue
    totalCost += cost

    return { h, quote, isLoading, cost, currentValue, pnl, pnlPct }
  })

  const totalPnl = totalValue - totalCost
  const totalPnlPct = totalCost > 0 ? (totalPnl / totalCost) * 100 : 0

  return (
    <div>
      {/* Summary bar */}
      <div
        className="grid grid-cols-3 gap-4 p-4 rounded-xl border mb-4"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <div>
          <p className="text-xs" style={{ color: '#9ca3af' }}>Total Cost</p>
          <p className="font-mono font-semibold text-white">{formatCurrency(totalCost)}</p>
        </div>
        <div>
          <p className="text-xs" style={{ color: '#9ca3af' }}>Current Value</p>
          <p className="font-mono font-semibold text-white">{formatCurrency(totalValue)}</p>
        </div>
        <div>
          <p className="text-xs" style={{ color: '#9ca3af' }}>Total P&amp;L</p>
          <p
            className="font-mono font-semibold"
            style={{ color: totalPnl >= 0 ? '#22c55e' : '#ef4444' }}
          >
            {totalPnl >= 0 ? '+' : ''}
            {formatCurrency(totalPnl)} ({formatPercent(totalPnlPct)})
          </p>
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-xl border overflow-hidden"
        style={{ borderColor: '#2e2e38' }}
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ backgroundColor: '#1a1a20', borderBottom: '1px solid #2e2e38' }}>
                <th className="text-left px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Ticker</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Qty</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Avg Cost</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Price</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Value</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>P&amp;L</th>
                <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Day</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map(({ h, quote, isLoading, cost, currentValue, pnl, pnlPct }) => (
                <tr
                  key={h.id}
                  className="border-t hover:bg-surface-hover transition-colors"
                  style={{ borderColor: '#2e2e38' }}
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/stock/${h.ticker}`}
                      className="flex items-center gap-1 group"
                    >
                      <span className="font-mono font-semibold text-white group-hover:text-primary transition-colors">
                        {h.ticker}
                      </span>
                      <ExternalLink className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: '#3B4FE0' }} />
                    </Link>
                    {h.company_name && (
                      <p className="text-xs mt-0.5 truncate max-w-[120px]" style={{ color: '#9ca3af' }}>
                        {h.company_name}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-white">
                    {h.quantity.toLocaleString()}
                  </td>
                  <td className="px-4 py-3 text-right font-mono" style={{ color: '#9ca3af' }}>
                    {formatCurrency(h.average_buy_price)}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-white">
                    {isLoading ? (
                      <Skeleton className="h-4 w-16 ml-auto" style={{ backgroundColor: '#2a2a32' }} />
                    ) : (
                      formatCurrency(quote?.price ?? 0)
                    )}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-white">
                    {isLoading ? (
                      <Skeleton className="h-4 w-20 ml-auto" style={{ backgroundColor: '#2a2a32' }} />
                    ) : (
                      formatCurrency(currentValue ?? 0)
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isLoading ? (
                      <Skeleton className="h-4 w-20 ml-auto" style={{ backgroundColor: '#2a2a32' }} />
                    ) : pnl !== null ? (
                      <div>
                        <div
                          className="font-mono text-sm font-medium"
                          style={{ color: pnl >= 0 ? '#22c55e' : '#ef4444' }}
                        >
                          {pnl >= 0 ? '+' : ''}
                          {formatCurrency(pnl)}
                        </div>
                        <div
                          className="font-mono text-xs"
                          style={{ color: pnl >= 0 ? '#22c55e' : '#ef4444' }}
                        >
                          {formatPercent(pnlPct ?? 0)}
                        </div>
                      </div>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {isLoading ? (
                      <Skeleton className="h-4 w-14 ml-auto" style={{ backgroundColor: '#2a2a32' }} />
                    ) : quote ? (
                      <span
                        className="font-mono text-sm"
                        style={{ color: quote.changePercent >= 0 ? '#22c55e' : '#ef4444' }}
                      >
                        {formatPercent(quote.changePercent)}
                      </span>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => deleteHolding(h.id, h.ticker)}
                      className="opacity-40 hover:opacity-100 transition-opacity"
                      title="Remove holding"
                    >
                      <Trash2 className="h-4 w-4" style={{ color: '#ef4444' }} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
