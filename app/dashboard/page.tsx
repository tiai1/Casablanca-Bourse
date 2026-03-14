import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import Link from 'next/link'
import { Plus, TrendingUp, Briefcase, Search, Star, Settings } from 'lucide-react'
import { NewsFeed } from '@/components/stock/NewsFeed'
import { MarketMovers } from '@/components/stock/MarketMovers'
import { Button } from '@/components/ui/button'
import type { LucideIcon } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Fetch portfolios
  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('id, name, description')
    .order('created_at', { ascending: true })

  const firstName = user.email?.split('@')[0] ?? 'there'

  return (
    <AppShell user={user}>
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, <span style={{ color: '#3B4FE0' }}>{firstName}</span>
          </h1>
          <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
            Here&apos;s what&apos;s happening in the markets today.
          </p>
        </div>
        <Link href="/portfolio/new">
          <Button size="sm">
            <Plus className="h-4 w-4" />
            New Portfolio
          </Button>
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Portfolios */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Briefcase className="h-5 w-5" style={{ color: '#3B4FE0' }} />
                Your Portfolios
              </h2>
              <Link href="/portfolio" className="text-sm" style={{ color: '#3B4FE0' }}>
                View all
              </Link>
            </div>

            {!portfolios || portfolios.length === 0 ? (
              <EmptyPortfolioCard />
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {portfolios.map((p) => (
                  <Link key={p.id} href={`/portfolio/${p.id}`}>
                    <div
                      className="rounded-xl border p-4 transition-colors hover:border-primary/50"
                      style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
                    >
                      <div
                        className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                        style={{ backgroundColor: '#3B4FE0' }}
                      >
                        <TrendingUp className="h-4 w-4 text-white" />
                      </div>
                      <h3 className="font-semibold text-white">{p.name}</h3>
                      {p.description && (
                        <p className="text-xs mt-0.5 line-clamp-1" style={{ color: '#9ca3af' }}>
                          {p.description}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
                <Link href="/portfolio/new">
                  <div
                    className="rounded-xl border border-dashed p-4 transition-colors hover:border-primary/50 flex flex-col items-center justify-center min-h-[100px] gap-2"
                    style={{ borderColor: '#2e2e38' }}
                  >
                    <Plus className="h-6 w-6" style={{ color: '#9ca3af' }} />
                    <span className="text-sm" style={{ color: '#9ca3af' }}>
                      New portfolio
                    </span>
                  </div>
                </Link>
              </div>
            )}
          </section>

          {/* Market news */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-white">Market News</h2>
            </div>
            <NewsFeed limit={8} />
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Market Movers */}
          <section>
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h2 className="text-base font-semibold text-white mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" style={{ color: '#3B4FE0' }} />
                Market Movers
              </h2>
              <MarketMovers />
            </div>
          </section>

          {/* Quick links */}
          <section>
            <div
              className="rounded-xl border p-4"
              style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
            >
              <h2 className="text-base font-semibold text-white mb-3">Quick Links</h2>
              <div className="space-y-1.5">
                {quickLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors hover:bg-surface-hover"
                    style={{ color: '#9ca3af' }}
                  >
                    <l.icon className="h-4 w-4" style={{ color: '#3B4FE0' }} />
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  )
}

function EmptyPortfolioCard() {
  return (
    <div
      className="rounded-xl border border-dashed p-8 text-center"
      style={{ borderColor: '#2e2e38' }}
    >
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
        style={{ backgroundColor: '#1e2a6e' }}
      >
        <Briefcase className="h-6 w-6" style={{ color: '#3B4FE0' }} />
      </div>
      <h3 className="font-semibold text-white mb-1">No portfolios yet</h3>
      <p className="text-sm mb-4" style={{ color: '#9ca3af' }}>
        Create your first portfolio to start tracking your investments.
      </p>
      <Link href="/portfolio/new">
        <Button>
          <Plus className="h-4 w-4" />
          Create portfolio
        </Button>
      </Link>
    </div>
  )
}

const quickLinks: { href: string; label: string; icon: LucideIcon }[] = [
  { href: '/screener', label: 'Stock Screener', icon: Search },
  { href: '/watchlist', label: 'Watchlist', icon: Star },
  { href: '/portfolio/new', label: 'New Portfolio', icon: Plus },
  { href: '/settings', label: 'Account Settings', icon: Settings },
]
