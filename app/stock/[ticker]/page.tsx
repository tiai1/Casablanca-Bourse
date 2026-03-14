import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/SuiteHeader'
import { StockDetailClient } from '@/components/stock/StockDetailClient'

interface Props {
  params: Promise<{ ticker: string }>
}

export default async function StockPage({ params }: Props) {
  const { ticker } = await params
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Fetch user portfolios for "add to portfolio" CTA
  const { data: portfolios } = user
    ? await supabase.from('portfolios').select('id, name').order('created_at')
    : { data: null }

  return (
    <AppShell user={user}>
      <StockDetailClient
        ticker={ticker.toUpperCase()}
        portfolios={portfolios ?? []}
        isAuthenticated={!!user}
      />
    </AppShell>
  )
}
