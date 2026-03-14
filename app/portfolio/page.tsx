import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import Link from 'next/link'
import { Plus, TrendingUp, Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default async function PortfoliosPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: portfolios } = await supabase
    .from('portfolios')
    .select('id, name, description, created_at')
    .order('created_at', { ascending: true })

  return (
    <AppShell user={user}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Portfolios</h1>
          <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
            Manage and track all your investment portfolios.
          </p>
        </div>
        <Link href="/portfolio/new">
          <Button>
            <Plus className="h-4 w-4" />
            New Portfolio
          </Button>
        </Link>
      </div>

      {!portfolios || portfolios.length === 0 ? (
        <div
          className="rounded-xl border border-dashed p-12 text-center max-w-md mx-auto mt-8"
          style={{ borderColor: '#2e2e38' }}
        >
          <div
            className="w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4"
            style={{ backgroundColor: '#1e2a6e' }}
          >
            <Briefcase className="h-7 w-7" style={{ color: '#3B4FE0' }} />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">No portfolios yet</h2>
          <p className="text-sm mb-6" style={{ color: '#9ca3af' }}>
            Create your first portfolio to start tracking your investments in real time.
          </p>
          <Link href="/portfolio/new">
            <Button>
              <Plus className="h-4 w-4" />
              Create portfolio
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {portfolios.map((p) => (
            <Link key={p.id} href={`/portfolio/${p.id}`}>
              <div
                className="rounded-xl border p-5 transition-colors hover:border-primary/50 cursor-pointer h-full"
                style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center mb-3"
                  style={{ backgroundColor: '#3B4FE0' }}
                >
                  <TrendingUp className="h-5 w-5 text-white" />
                </div>
                <h3 className="font-semibold text-white mb-1">{p.name}</h3>
                {p.description && (
                  <p className="text-sm line-clamp-2" style={{ color: '#9ca3af' }}>
                    {p.description}
                  </p>
                )}
                <p className="text-xs mt-3" style={{ color: '#6b7280' }}>
                  Created {new Date(p.created_at).toLocaleDateString()}
                </p>
              </div>
            </Link>
          ))}
          {/* Add new */}
          <Link href="/portfolio/new">
            <div
              className="rounded-xl border border-dashed p-5 flex flex-col items-center justify-center min-h-[140px] gap-2 transition-colors hover:border-primary/50 cursor-pointer"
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
    </AppShell>
  )
}
