import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { AppShell } from '@/components/layout/SuiteHeader'
import { SettingsClient } from '@/components/settings/SettingsClient'

export default async function SettingsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  return (
    <AppShell user={user}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Account Settings</h1>
        <p className="text-sm mt-0.5" style={{ color: '#9ca3af' }}>
          Manage your account and API keys.
        </p>
      </div>
      <SettingsClient user={{ id: user.id, email: user.email ?? '' }} />
    </AppShell>
  )
}
