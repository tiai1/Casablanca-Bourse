'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X, TrendingUp, ExternalLink, LogOut, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

const SUITE_URL = process.env.NEXT_PUBLIC_SUITE_URL ?? 'https://www.tiaisolutions.pro'

const navLinks = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/portfolio', label: 'Portfolio' },
  { href: '/screener', label: 'Screener' },
  { href: '/stock/SPY', label: 'Markets' },
  { href: '/watchlist', label: 'Watchlist' },
]

interface SuiteHeaderProps {
  user?: { email?: string } | null
}

export function SuiteHeader({ user }: SuiteHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <header
      className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-sm"
      style={{ backgroundColor: 'rgba(24,24,27,0.95)' }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <Link href={SUITE_URL} className="flex items-center gap-2 group">
              <TIAILogo />
              <div className="flex flex-col leading-tight">
                <span
                  className="text-sm font-bold"
                  style={{ color: '#3B4FE0' }}
                >
                  TIAI Solutions
                </span>
                <span className="text-xs text-secondary -mt-0.5">TIAI Markets</span>
              </div>
            </Link>

            <div className="hidden sm:flex items-center gap-1 ml-1">
              <span className="text-border text-lg leading-none select-none">|</span>
              <Link
                href={SUITE_URL}
                className="flex items-center gap-1 text-xs text-secondary hover:text-white transition-colors ml-1"
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink className="h-3 w-3" />
                Back to Suite
              </Link>
            </div>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-1.5 rounded-md text-sm font-medium transition-colors',
                  pathname === link.href || pathname.startsWith(link.href + '/')
                    ? 'text-white bg-surface'
                    : 'text-secondary hover:text-white hover:bg-surface/60'
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {user ? (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/settings"
                  className="flex items-center gap-1.5 text-sm text-secondary hover:text-white transition-colors px-2 py-1.5 rounded-md hover:bg-surface"
                >
                  <User className="h-4 w-4" />
                  <span className="max-w-[120px] truncate">{user.email}</span>
                </Link>
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-1.5 text-sm text-secondary hover:text-negative transition-colors px-2 py-1.5 rounded-md hover:bg-surface"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-sm text-secondary hover:text-white transition-colors px-3 py-1.5"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="text-sm font-semibold text-white px-3 py-1.5 rounded-lg transition-colors"
                  style={{ backgroundColor: '#3B4FE0' }}
                >
                  Sign up
                </Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 text-secondary hover:text-white transition-colors rounded-md hover:bg-surface"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface">
          <nav className="px-4 py-3 flex flex-col gap-1">
            <Link
              href={SUITE_URL}
              className="flex items-center gap-1.5 text-xs text-secondary py-2 border-b border-border mb-1"
              onClick={() => setMobileOpen(false)}
            >
              <ExternalLink className="h-3 w-3" />
              Back to Suite
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'px-3 py-2.5 rounded-md text-sm font-medium transition-colors',
                  pathname === link.href
                    ? 'text-white bg-surface-hover'
                    : 'text-secondary hover:text-white hover:bg-surface-hover'
                )}
                onClick={() => setMobileOpen(false)}
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 pt-2 border-t border-border">
              {user ? (
                <>
                  <Link
                    href="/settings"
                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-secondary hover:text-white"
                    onClick={() => setMobileOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    {user.email}
                  </Link>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 px-3 py-2.5 text-sm text-secondary hover:text-negative w-full text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-3 py-2.5 text-sm text-secondary hover:text-white"
                    onClick={() => setMobileOpen(false)}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/signup"
                    className="block mt-1 px-3 py-2.5 text-sm font-semibold text-white text-center rounded-lg"
                    style={{ backgroundColor: '#3B4FE0' }}
                    onClick={() => setMobileOpen(false)}
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  )
}

function TIAILogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="36" height="36" rx="8" fill="#18181b" />
      <rect width="36" height="36" rx="8" fill="#3B4FE0" fillOpacity="0.15" />
      {/* T letter */}
      <path d="M8 10H28V14H20V26H16V14H8V10Z" fill="#3B4FE0" />
      {/* Arrow/lightning accent */}
      <path d="M22 16L27 21L24 21L24 26L20 26L20 21L17 21L22 16Z" fill="#3B4FE0" fillOpacity="0.7" />
    </svg>
  )
}

export function AppShell({ children, user }: { children: React.ReactNode; user?: { email?: string } | null }) {
  return (
    <div className="min-h-screen" style={{ backgroundColor: '#18181b' }}>
      <SuiteHeader user={user} />
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>
    </div>
  )
}
