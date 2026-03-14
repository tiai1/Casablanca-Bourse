'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Eye, EyeOff, CheckCircle, AlertTriangle } from 'lucide-react'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  async function handleGoogleLogin() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
  }

  if (success) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4"
        style={{ backgroundColor: '#18181b' }}
      >
        <div
          className="w-full max-w-sm rounded-xl border p-8 text-center"
          style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
        >
          <CheckCircle className="h-12 w-12 text-positive mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Check your email</h2>
          <p className="text-secondary text-sm">
            We&apos;ve sent a confirmation link to <strong className="text-white">{email}</strong>.
            Click it to activate your account.
          </p>
          <Link href="/login" className="mt-6 inline-block">
            <Button variant="secondary" className="w-full">Back to Sign in</Button>
          </Link>
        </div>
      </div>
    )
  }

  const configured = isSupabaseConfigured()

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4"
      style={{ backgroundColor: '#18181b' }}
    >
      {!configured && (
        <div className="w-full max-w-sm mb-4 rounded-lg border px-4 py-3 flex items-start gap-2 text-sm"
          style={{ backgroundColor: '#2a1a00', borderColor: '#f59e0b', color: '#f59e0b' }}>
          <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
          <span>Supabase is not configured. Add your keys to <code>.env.local</code> to enable auth.</span>
        </div>
      )}
      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <div className="mb-3">
          <TIAILogoLarge />
        </div>
        <h1 className="text-2xl font-bold text-white">Create your account</h1>
        <p className="text-secondary text-sm mt-1">Start tracking your portfolio for free</p>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-sm rounded-xl border p-6"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="pr-10"
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary hover:text-white"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-negative/10 border border-negative/30 px-3 py-2 text-sm text-negative">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" style={{ borderColor: '#2e2e38' }} />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="px-2 text-secondary" style={{ backgroundColor: '#222228' }}>
              or continue with
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="secondary"
          className="w-full"
          onClick={handleGoogleLogin}
        >
          <GoogleIcon />
          Google
        </Button>

        <p className="mt-4 text-center text-sm text-secondary">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>

      <Link href="/" className="mt-6 text-xs text-secondary hover:text-white transition-colors">
        ← Back to home
      </Link>
    </div>
  )
}

function TIAILogoLarge() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="44" height="44" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="36" height="36" rx="8" fill="#18181b" />
        <rect width="36" height="36" rx="8" fill="#3B4FE0" fillOpacity="0.15" />
        <path d="M8 10H28V14H20V26H16V14H8V10Z" fill="#3B4FE0" />
        <path d="M22 16L27 21L24 21L24 26L20 26L20 21L17 21L22 16Z" fill="#3B4FE0" fillOpacity="0.7" />
      </svg>
      <span className="text-xl font-bold" style={{ color: '#3B4FE0' }}>TIAI Markets</span>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
    </svg>
  )
}
