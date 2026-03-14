import { NextRequest, NextResponse } from 'next/server'
import { fetchHistory } from '@/lib/api/yahoo'

const cache = new Map<string, { data: unknown; expiresAt: number }>()
const TTL = 5 * 60 * 1000 // 5 minutes

export async function GET(request: NextRequest) {
  const ticker = request.nextUrl.searchParams.get('ticker')
  const range = (request.nextUrl.searchParams.get('range') ?? '1y') as
    | '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y'

  if (!ticker) {
    return NextResponse.json({ error: 'ticker is required' }, { status: 400 })
  }

  const key = `${ticker.toUpperCase()}_${range}`
  const cached = cache.get(key)
  if (cached && cached.expiresAt > Date.now()) {
    return NextResponse.json(cached.data)
  }

  try {
    const data = await fetchHistory(ticker, range)
    cache.set(key, { data, expiresAt: Date.now() + TTL })
    return NextResponse.json(data)
  } catch (err) {
    console.error('History fetch error:', err)
    return NextResponse.json(
      { error: `Failed to fetch history for ${ticker}` },
      { status: 500 }
    )
  }
}
