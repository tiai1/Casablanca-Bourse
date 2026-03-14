import { NextResponse } from 'next/server'
import { fetchMarketMovers } from '@/lib/api/alpha-vantage'

let cache: { data: unknown; expiresAt: number } | null = null
const TTL = 5 * 60 * 1000 // 5 minutes

export async function GET() {
  if (cache && cache.expiresAt > Date.now()) {
    return NextResponse.json(cache.data)
  }

  try {
    const data = await fetchMarketMovers()
    cache = { data, expiresAt: Date.now() + TTL }
    return NextResponse.json(data)
  } catch (err) {
    console.error('Movers fetch error:', err)
    return NextResponse.json(
      { topGainers: [], topLosers: [], mostActive: [] },
      { status: 500 }
    )
  }
}
