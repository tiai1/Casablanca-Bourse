import { cn, formatCurrency, formatPercent } from '@/lib/utils'

interface PriceDisplayProps {
  price: number
  change?: number
  changePercent?: number
  currency?: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function PriceDisplay({
  price,
  change,
  changePercent,
  currency = 'USD',
  size = 'md',
  className,
}: PriceDisplayProps) {
  const isPositive = (change ?? 0) >= 0
  const color = isPositive ? '#22c55e' : '#ef4444'

  const sizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-2xl font-bold',
  }

  return (
    <div className={cn('flex items-baseline gap-2', className)}>
      <span
        className={cn('font-mono font-semibold', sizeClasses[size])}
        style={{ color: '#ffffff' }}
      >
        {formatCurrency(price, currency)}
      </span>
      {change !== undefined && changePercent !== undefined && (
        <span
          className={cn('font-mono text-sm font-medium')}
          style={{ color }}
        >
          {isPositive ? '+' : ''}
          {formatCurrency(change, currency)} ({formatPercent(changePercent)})
        </span>
      )}
    </div>
  )
}

interface PnLBadgeProps {
  value: number
  percent?: number
  currency?: string
  className?: string
}

export function PnLBadge({ value, percent, currency = 'USD', className }: PnLBadgeProps) {
  const isPositive = value >= 0
  const bg = isPositive ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)'
  const color = isPositive ? '#22c55e' : '#ef4444'

  return (
    <span
      className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-mono font-semibold', className)}
      style={{ backgroundColor: bg, color }}
    >
      {isPositive ? '+' : ''}
      {formatCurrency(value, currency)}
      {percent !== undefined && ` (${formatPercent(percent)})`}
    </span>
  )
}
