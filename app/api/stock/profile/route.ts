import { NextRequest, NextResponse } from 'next/server'
import { fetchProfile } from '@/lib/api/yahoo'

const cache = new Map<string, { data: unknown; expiresAt: number }>()
const TTL = 30 * 60 * 1000 // 30 minutes

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get('ticker')

  if (!ticker) {
    return NextResponse.json({ error: 'ticker is required' }, { status: 400 })
  }

  const key = ticker.toUpperCase()
  const cached = cache.get(key)
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data)
  }

  try {
    const data = await fetchProfile(ticker)
    cache.set(key, { data, expiresAt: Date.now() + TTL })
    return NextResponse.json(data)
  } catch (err) {
    console.error('Profile fetch error:', err)
    return NextResponse.json(null, { status: 500 })
  }
}
