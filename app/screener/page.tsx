import { createClient } from '@/lib/supabase/server'
import { AppShell } from '@/components/layout/SuiteHeader'
import { ScreenerClient } from '@/components/stock/ScreenerClient'

export default async function ScreenerPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: portfolios } = user
    ? await supabase.from('portfolios').select('id, name').order('created_at')
    : { data: null }

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Stock Screener</h1>
        <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
          Search and filter stocks to find your next investment.
        </p>
      </div>
      <ScreenerClient portfolios={portfolios ?? []} isAuthenticated={!!user} />
    </AppShell>
  )
}
