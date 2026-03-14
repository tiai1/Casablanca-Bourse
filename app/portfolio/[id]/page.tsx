import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import Link from 'next/link'
import { ArrowLeft, List, Trash2 } from 'lucide-react'
import { AddHoldingDialog } from '@/components/portfolio/AddHoldingDialog'
import { HoldingsTable } from '@/components/portfolio/HoldingsTable'
import { Button } from '@/components/ui/button'
import { DeletePortfolioButton } from '@/components/portfolio/DeletePortfolioButton'

interface Props {
  params: Promise<{ id: string }>
}

export default async function PortfolioDetailPage({ params }: Props) {
  const { id } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('id, name, description')
    .eq('id', id)
    .single()

  if (!portfolio) notFound()

  const { data: holdings } = await supabase
    .from('holdings')
    .select('id, ticker, company_name, quantity, average_buy_price, buy_date')
    .eq('portfolio_id', id)
    .order('created_at', { ascending: true })

  return (
    <AppShell user={user}>
      {/* Breadcrumb */}
      <Link
        href="/portfolio"
        className="inline-flex items-center gap-1.5 text-sm mb-4 transition-colors"
        style={{ color: '#9ca3af' }}
      >
        <ArrowLeft className="h-4 w-4" />
        All Portfolios
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">{portfolio.name}</h1>
          {portfolio.description && (
            <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
              {portfolio.description}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/portfolio/${id}/transactions`}>
            <Button variant="secondary" size="sm">
              <List className="h-4 w-4" />
              Transactions
            </Button>
          </Link>
          <AddHoldingDialog portfolioId={id} />
          <DeletePortfolioButton portfolioId={id} portfolioName={portfolio.name} />
        </div>
      </div>

      {/* Holdings */}
      <HoldingsTable holdings={holdings ?? []} portfolioId={id} />
    </AppShell>
  )
}
