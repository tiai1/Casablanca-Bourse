'use client'

import { useQuery } from '@tanstack/react-query'
import { stockApi, type MarketMover } from '@/lib/api/client'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Link from 'next/link'
import { formatCurrency, formatPercent } from '@/lib/utils'

export function MarketMovers() {
  const { data, isLoading } = useQuery({
    queryKey: ['market-movers'],
    queryFn: () => stockApi.getMovers(),
    staleTime: 5 * 60 * 1000,
  })

  if (isLoading) {
    return (
      <div className="space-y-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <Skeleton key={i} className="h-10 rounded-lg" style={{ backgroundColor: '#2a2a32' }} />
        ))}
      </div>
    )
  }

  return (
    <Tabs defaultValue="gainers">
      <TabsList className="w-full mb-3">
        <TabsTrigger value="gainers" className="flex-1">Gainers</TabsTrigger>
        <TabsTrigger value="losers" className="flex-1">Losers</TabsTrigger>
        <TabsTrigger value="active" className="flex-1">Active</TabsTrigger>
      </TabsList>

      <TabsContent value="gainers">
        <MoverList movers={data?.topGainers ?? []} />
      </TabsContent>
      <TabsContent value="losers">
        <MoverList movers={data?.topLosers ?? []} />
      </TabsContent>
      <TabsContent value="active">
        <MoverList movers={data?.mostActive ?? []} />
      </TabsContent>
    </Tabs>
  )
}

function MoverList({ movers }: { movers: MarketMover[] }) {
  if (!movers.length) {
    return (
      <p className="text-sm text-center py-4" style={{ color: '#9ca3af' }}>
        No data available
      </p>
    )
  }

  return (
    <div className="space-y-1.5">
      {movers.map((m) => {
        const isPos = m.changePercent >= 0
        return (
          <Link
            key={m.ticker}
            href={`/stock/${m.ticker}`}
            className="flex items-center justify-between px-3 py-2 rounded-lg transition-colors hover:bg-surface-hover"
            style={{ backgroundColor: '#222228' }}
          >
            <div>
              <span className="font-mono font-semibold text-sm text-white">{m.ticker}</span>
            </div>
            <div className="text-right">
              <div className="font-mono text-sm text-white">{formatCurrency(m.price)}</div>
              <div
                className="font-mono text-xs font-medium"
                style={{ color: isPos ? '#22c55e' : '#ef4444' }}
              >
                {isPos ? '+' : ''}
                {formatPercent(m.changePercent)}
              </div>
            </div>
          </Link>
        )
      })}
    </div>
  )
}
