import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import { WatchlistClient } from '@/components/stock/WatchlistClient'

export default async function WatchlistPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch watchlists with their items
  const { data: watchlists } = await supabase
    .from('watchlists')
    .select('id, name, created_at, watchlist_items(id, ticker, added_at)')
    .order('created_at', { ascending: true })

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Watchlist</h1>
        <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
          Track stocks you&apos;re watching without adding them to a portfolio.
        </p>
      </div>
      <WatchlistClient watchlists={watchlists ?? []} userId={user.id} />
    </AppShell>
  )
}
