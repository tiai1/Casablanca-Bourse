'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { LogOut, Key, User, Mail } from 'lucide-react'

interface SettingsClientProps {
  user: { id: string; email: string }
}

export function SettingsClient({ user }: SettingsClientProps) {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loadingPassword, setLoadingPassword] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match')
      return
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }

    setLoadingPassword(true)
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Password updated')
      setNewPassword('')
      setConfirmPassword('')
    }
    setLoadingPassword(false)
  }

  return (
    <div className="max-w-xl space-y-6">
      {/* Account info */}
      <div
        className="rounded-xl border p-5"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <User className="h-4 w-4" style={{ color: '#3B4FE0' }} />
          <h2 className="text-base font-semibold text-white">Account</h2>
        </div>

        <div className="space-y-3">
          <div>
            <Label>Email</Label>
            <div
              className="mt-1.5 flex items-center gap-2 px-3 py-2 rounded-lg border text-sm"
              style={{ backgroundColor: '#18181b', borderColor: '#2e2e38', color: '#9ca3af' }}
            >
              <Mail className="h-4 w-4 shrink-0" />
              {user.email}
            </div>
          </div>

          <div>
            <Label>User ID</Label>
            <div
              className="mt-1.5 px-3 py-2 rounded-lg border text-xs font-mono truncate"
              style={{ backgroundColor: '#18181b', borderColor: '#2e2e38', color: '#6b7280' }}
            >
              {user.id}
            </div>
          </div>
        </div>
      </div>

      {/* Change password */}
      <div
        className="rounded-xl border p-5"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Key className="h-4 w-4" style={{ color: '#3B4FE0' }} />
          <h2 className="text-base font-semibold text-white">Change Password</h2>
        </div>

        <form onSubmit={handleChangePassword} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="new-password">New Password</Label>
            <Input
              id="new-password"
              type="password"
              placeholder="Min. 8 characters"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              minLength={8}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="confirm-password">Confirm Password</Label>
            <Input
              id="confirm-password"
              type="password"
              placeholder="Repeat new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={loadingPassword || !newPassword}>
            {loadingPassword ? 'Updating…' : 'Update Password'}
          </Button>
        </form>
      </div>

      {/* Environment info */}
      <div
        className="rounded-xl border p-5"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Key className="h-4 w-4" style={{ color: '#3B4FE0' }} />
          <h2 className="text-base font-semibold text-white">Data Sources</h2>
        </div>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span style={{ color: '#9ca3af' }}>Stock quotes</span>
            <span className="text-white">Yahoo Finance (yahoo-finance2)</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: '#9ca3af' }}>News &amp; sentiment</span>
            <span className="text-white">Alpha Vantage API</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: '#9ca3af' }}>Market movers</span>
            <span className="text-white">Alpha Vantage API</span>
          </div>
        </div>
        <p className="text-xs mt-3" style={{ color: '#6b7280' }}>
          API keys are configured server-side via environment variables. See .env.example for setup.
        </p>
      </div>

      {/* Sign out */}
      <div
        className="rounded-xl border p-5"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <h2 className="text-base font-semibold text-white mb-3">Session</h2>
        <Button variant="destructive" onClick={handleSignOut}>
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    </div>
  )
}
