import { NextRequest, NextResponse } from 'next/server'
import { searchTickers } from '@/lib/api/yahoo'

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')

  if (!q || q.trim().length < 1) {
    return NextResponse.json([])
  }

  try {
    const data = await searchTickers(q)
    return NextResponse.json(data)
  } catch (err) {
    console.error('Search error:', err)
    return NextResponse.json([], { status: 500 })
  }
}
