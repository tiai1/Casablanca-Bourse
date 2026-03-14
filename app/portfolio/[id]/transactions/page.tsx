import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { formatCurrency } from '@/lib/utils'

interface Props {
  params: Promise<{ id: string }>
}

export default async function TransactionsPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('id, name')
    .eq('id', id)
    .single()

  if (!portfolio) notFound()

  const { data: transactions } = await supabase
    .from('transactions')
    .select('id, ticker, type, quantity, price, date, fees, notes')
    .eq('portfolio_id', id)
    .order('date', { ascending: false })

  return (
    <AppShell user={user}>
      <Link
        href={`/portfolio/${id}`}
        className="inline-flex items-center gap-1.5 text-sm mb-4 transition-colors"
        style={{ color: '#9ca3af' }}
      >
        <ArrowLeft className="h-4 w-4" />
        {portfolio.name}
      </Link>

      <h1 className="text-2xl font-bold text-white mb-6">Transaction History</h1>

      {!transactions || transactions.length === 0 ? (
        <div
          className="rounded-xl border p-8 text-center"
          style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
        >
          <p className="text-sm" style={{ color: '#9ca3af' }}>
            No transactions yet. They&apos;re automatically logged when you add or remove holdings.
          </p>
        </div>
      ) : (
        <div
          className="rounded-xl border overflow-hidden"
          style={{ borderColor: '#2e2e38' }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr
                  style={{ backgroundColor: '#1a1a20', borderBottom: '1px solid #2e2e38' }}
                >
                  <th className="text-left px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Date</th>
                  <th className="text-left px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Ticker</th>
                  <th className="text-left px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Type</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Qty</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Price</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Total</th>
                  <th className="text-right px-4 py-3 font-medium" style={{ color: '#9ca3af' }}>Fees</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => (
                  <tr
                    key={t.id}
                    className="border-t hover:bg-surface-hover transition-colors"
                    style={{ borderColor: '#2e2e38' }}
                  >
                    <td className="px-4 py-3" style={{ color: '#9ca3af' }}>
                      {new Date(t.date).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3">
                      <Link
                        href={`/stock/${t.ticker}`}
                        className="font-mono font-semibold text-white hover:text-primary transition-colors"
                      >
                        {t.ticker}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="text-xs font-semibold px-2 py-0.5 rounded-md"
                        style={{
                          backgroundColor:
                            t.type === 'BUY' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                          color: t.type === 'BUY' ? '#22c55e' : '#ef4444',
                        }}
                      >
                        {t.type}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {t.quantity}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {formatCurrency(t.price)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-white">
                      {formatCurrency(t.quantity * t.price)}
                    </td>
                    <td className="px-4 py-3 text-right font-mono" style={{ color: '#9ca3af' }}>
                      {t.fees ? formatCurrency(t.fees) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  )
}
