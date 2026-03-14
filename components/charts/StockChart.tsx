'use client'

import { useState, useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { stockApi, type HistoryPoint } from '@/lib/api/client'
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  ReferenceLine,
} from 'recharts'
import { Skeleton } from '@/components/ui/skeleton'
import { format, parseISO } from 'date-fns'

type Range = '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y'
type Indicator = 'SMA20' | 'SMA50' | 'SMA200' | 'EMA20' | 'BB'

const RANGES: { label: string; value: Range }[] = [
  { label: '1D', value: '1d' },
  { label: '5D', value: '5d' },
  { label: '1M', value: '1mo' },
  { label: '3M', value: '3mo' },
  { label: '6M', value: '6mo' },
  { label: '1Y', value: '1y' },
  { label: '5Y', value: '5y' },
]

const INDICATORS: { label: string; value: Indicator; color: string }[] = [
  { label: 'SMA 20', value: 'SMA20', color: '#f59e0b' },
  { label: 'SMA 50', value: 'SMA50', color: '#8b5cf6' },
  { label: 'SMA 200', value: 'SMA200', color: '#06b6d4' },
  { label: 'EMA 20', value: 'EMA20', color: '#ec4899' },
  { label: 'Bollinger', value: 'BB', color: '#9ca3af' },
]

interface StockChartProps {
  ticker: string
  currentPrice?: number
}

function sma(data: number[], period: number): (number | null)[] {
  return data.map((_, i) => {
    if (i < period - 1) return null
    const slice = data.slice(i - period + 1, i + 1)
    return slice.reduce((a, b) => a + b, 0) / period
  })
}

function ema(data: number[], period: number): (number | null)[] {
  const k = 2 / (period + 1)
  const result: (number | null)[] = new Array(data.length).fill(null)
  let prev: number | null = null
  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      continue
    } else if (i === period - 1) {
      prev = data.slice(0, period).reduce((a, b) => a + b, 0) / period
      result[i] = prev
    } else {
      prev = data[i] * k + prev! * (1 - k)
      result[i] = prev
    }
  }
  return result
}

function bollingerBands(
  data: number[],
  period = 20,
  multiplier = 2
): { upper: (number | null)[]; lower: (number | null)[]; middle: (number | null)[] } {
  const middle = sma(data, period)
  const upper: (number | null)[] = []
  const lower: (number | null)[] = []

  for (let i = 0; i < data.length; i++) {
    if (i < period - 1) {
      upper.push(null)
      lower.push(null)
    } else {
      const slice = data.slice(i - period + 1, i + 1)
      const avg = middle[i]!
      const stdDev = Math.sqrt(slice.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / period)
      upper.push(avg + multiplier * stdDev)
      lower.push(avg - multiplier * stdDev)
    }
  }

  return { upper, lower, middle }
}

export function StockChart({ ticker, currentPrice }: StockChartProps) {
  const [range, setRange] = useState<Range>('1y')
  const [activeIndicators, setActiveIndicators] = useState<Set<Indicator>>(new Set())

  const { data: history, isLoading } = useQuery({
    queryKey: ['history', ticker, range],
    queryFn: () => stockApi.getHistory(ticker, range),
    staleTime: 5 * 60 * 1000,
  })

  const chartData = useMemo(() => {
    if (!history?.length) return []

    const closes = history.map((h) => h.close)
    const sma20 = sma(closes, 20)
    const sma50 = sma(closes, 50)
    const sma200 = sma(closes, 200)
    const ema20 = ema(closes, 20)
    const bb = bollingerBands(closes, 20)

    return history.map((h, i) => ({
      ...h,
      date: h.date,
      SMA20: sma20[i],
      SMA50: sma50[i],
      SMA200: sma200[i],
      EMA20: ema20[i],
      BBUpper: bb.upper[i],
      BBLower: bb.lower[i],
      BBMiddle: bb.middle[i],
    }))
  }, [history])

  const isPositive = chartData.length >= 2
    ? chartData[chartData.length - 1].close >= chartData[0].close
    : true

  const lineColor = isPositive ? '#22c55e' : '#ef4444'

  function toggleIndicator(ind: Indicator) {
    setActiveIndicators((prev) => {
      const next = new Set(prev)
      if (next.has(ind)) next.delete(ind)
      else next.add(ind)
      return next
    })
  }

  function formatXAxisTick(dateStr: string) {
    try {
      const d = new Date(dateStr)
      if (range === '1d' || range === '5d') return format(d, 'HH:mm')
      if (range === '1mo') return format(d, 'MMM d')
      if (range === '5y') return format(d, 'yyyy')
      return format(d, 'MMM d')
    } catch {
      return ''
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-8 w-48" style={{ backgroundColor: '#2a2a32' }} />
        <Skeleton className="h-64 w-full" style={{ backgroundColor: '#2a2a32' }} />
      </div>
    )
  }

  if (!chartData.length) {
    return (
      <div
        className="rounded-xl border p-8 text-center"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <p className="text-sm" style={{ color: '#9ca3af' }}>
          No chart data available for {ticker}.
        </p>
      </div>
    )
  }

  const yMin = Math.min(...chartData.map((d) => d.low)) * 0.998
  const yMax = Math.max(...chartData.map((d) => d.high)) * 1.002

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-4">
        {/* Range selector */}
        <div
          className="flex items-center gap-0.5 rounded-lg p-0.5"
          style={{ backgroundColor: '#222228', border: '1px solid #2e2e38' }}
        >
          {RANGES.map((r) => (
            <button
              key={r.value}
              onClick={() => setRange(r.value)}
              className="px-2.5 py-1 text-xs font-semibold rounded-md transition-colors"
              style={{
                backgroundColor: range === r.value ? '#3B4FE0' : 'transparent',
                color: range === r.value ? '#fff' : '#9ca3af',
              }}
            >
              {r.label}
            </button>
          ))}
        </div>

        {/* Indicators */}
        <div className="flex flex-wrap gap-1.5">
          {INDICATORS.map((ind) => (
            <button
              key={ind.value}
              onClick={() => toggleIndicator(ind.value)}
              className="px-2 py-0.5 text-xs font-medium rounded-md border transition-colors"
              style={{
                backgroundColor: activeIndicators.has(ind.value)
                  ? `${ind.color}20`
                  : 'transparent',
                borderColor: activeIndicators.has(ind.value) ? ind.color : '#2e2e38',
                color: activeIndicators.has(ind.value) ? ind.color : '#6b7280',
              }}
            >
              {ind.label}
            </button>
          ))}
        </div>
      </div>

      {/* Price chart */}
      <div style={{ height: 320 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2e2e38" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={formatXAxisTick}
              tick={{ fill: '#6b7280', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              minTickGap={60}
            />
            <YAxis
              domain={[yMin, yMax]}
              tickFormatter={(v) => `$${v.toFixed(0)}`}
              tick={{ fill: '#6b7280', fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={60}
              orientation="right"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#222228',
                border: '1px solid #2e2e38',
                borderRadius: '8px',
                color: '#fff',
                fontSize: 12,
              }}
              formatter={(value: unknown, name: unknown) => [
                typeof value === 'number' ? `$${value.toFixed(2)}` : String(value ?? ''),
                String(name ?? ''),
              ]}
              labelFormatter={(label) => {
                try {
                  return format(new Date(label), 'PPp')
                } catch {
                  return label
                }
              }}
            />

            {/* BB bands */}
            {activeIndicators.has('BB') && (
              <>
                <Area
                  dataKey="BBUpper"
                  stroke="none"
                  fill="#9ca3af"
                  fillOpacity={0.05}
                  isAnimationActive={false}
                  dot={false}
                />
                <Line
                  dataKey="BBUpper"
                  stroke="#9ca3af"
                  strokeWidth={1}
                  dot={false}
                  strokeDasharray="3 3"
                  isAnimationActive={false}
                />
                <Line
                  dataKey="BBMiddle"
                  stroke="#9ca3af"
                  strokeWidth={1}
                  dot={false}
                  isAnimationActive={false}
                />
                <Line
                  dataKey="BBLower"
                  stroke="#9ca3af"
                  strokeWidth={1}
                  dot={false}
                  strokeDasharray="3 3"
                  isAnimationActive={false}
                />
              </>
            )}

            {/* Price line */}
            <Line
              dataKey="close"
              stroke={lineColor}
              strokeWidth={1.5}
              dot={false}
              isAnimationActive={false}
              name="Price"
            />

            {/* Indicators */}
            {activeIndicators.has('SMA20') && (
              <Line
                dataKey="SMA20"
                stroke="#f59e0b"
                strokeWidth={1.2}
                dot={false}
                isAnimationActive={false}
                name="SMA 20"
              />
            )}
            {activeIndicators.has('SMA50') && (
              <Line
                dataKey="SMA50"
                stroke="#8b5cf6"
                strokeWidth={1.2}
                dot={false}
                isAnimationActive={false}
                name="SMA 50"
              />
            )}
            {activeIndicators.has('SMA200') && (
              <Line
                dataKey="SMA200"
                stroke="#06b6d4"
                strokeWidth={1.2}
                dot={false}
                isAnimationActive={false}
                name="SMA 200"
              />
            )}
            {activeIndicators.has('EMA20') && (
              <Line
                dataKey="EMA20"
                stroke="#ec4899"
                strokeWidth={1.2}
                dot={false}
                isAnimationActive={false}
                name="EMA 20"
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Volume chart */}
      <div style={{ height: 80, marginTop: 4 }}>
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 0, right: 5, left: 5, bottom: 0 }}>
            <XAxis dataKey="date" hide />
            <YAxis hide />
            <Bar
              dataKey="volume"
              fill="#3B4FE0"
              fillOpacity={0.4}
              isAnimationActive={false}
              name="Volume"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-center mt-1" style={{ color: '#6b7280' }}>Volume</p>
    </div>
  )
}
