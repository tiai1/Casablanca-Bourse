'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { toast } from 'sonner'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function NewPortfolioPage() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    const { data, error } = await supabase
      .from('portfolios')
      .insert({ user_id: user.id, name: name.trim(), description: description.trim() || null })
      .select('id')
      .single()

    if (error) {
      toast.error('Failed to create portfolio')
      setLoading(false)
      return
    }

    toast.success('Portfolio created!')
    router.push(`/portfolio/${data.id}`)
  }

  return (
    <AppShell>
      <div className="max-w-lg mx-auto">
        <Link
          href="/portfolio"
          className="inline-flex items-center gap-1.5 text-sm mb-6 transition-colors"
          style={{ color: '#9ca3af' }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to portfolios
        </Link>

        <h1 className="text-2xl font-bold text-white mb-1">New Portfolio</h1>
        <p className="text-sm mb-6" style={{ color: '#9ca3af' }}>
          Give your portfolio a name to get started.
        </p>

        <div
          className="rounded-xl border p-6"
          style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name">Portfolio Name *</Label>
              <Input
                id="name"
                placeholder="e.g. Growth Stocks, Dividend Portfolio"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={80}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description">Description (optional)</Label>
              <textarea
                id="description"
                placeholder="What is this portfolio for?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={500}
                rows={3}
                className="w-full rounded-lg border px-3 py-2 text-sm text-white placeholder:text-secondary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                style={{ backgroundColor: '#18181b', borderColor: '#2e2e38' }}
              />
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="submit" disabled={loading || !name.trim()}>
                {loading ? 'Creating…' : 'Create Portfolio'}
              </Button>
              <Link href="/portfolio">
                <Button type="button" variant="secondary">
                  Cancel
                </Button>
              </Link>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  )
}
