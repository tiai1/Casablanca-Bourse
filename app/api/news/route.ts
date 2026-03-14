import { NextRequest, NextResponse } from 'next/server'
import { fetchNewsSentiment } from '@/lib/api/alpha-vantage'

const cache = new Map<string, { data: unknown; expiresAt: number }>()
const TTL = 15 * 60 * 1000 // 15 minutes

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get('ticker') ?? undefined
  const key = ticker ?? '__market__'

  const cached = cache.get(key)
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data)
  }

  try {
    const data = await fetchNewsSentiment(ticker)
    cache.set(key, { data, expiresAt: Date.now() + TTL })
    return NextResponse.json(data)
  } catch (err) {
    console.error('News fetch error:', err)
    return NextResponse.json([], { status: 500 })
  }
}
