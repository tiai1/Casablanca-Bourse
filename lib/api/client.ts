// Browser-side typed API client — calls Next.js API routes

import type { StockQuote, HistoryPoint, SearchResult, CompanyProfile } from './yahoo'
import type { NewsArticle, MarketMover } from './alpha-vantage'

export type { StockQuote, HistoryPoint, SearchResult, CompanyProfile, NewsArticle, MarketMover }

async function apiFetch<T>(url: string): Promise<T> {
  const res = await fetch(url)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error ?? `API error ${res.status}`)
  }
  return res.json()
}

export const stockApi = {
  getQuote: (ticker: string) =>
    apiFetch<StockQuote>(`/api/stock/quote?ticker=${encodeURIComponent(ticker)}`),

  getHistory: (ticker: string, range = '1y') =>
    apiFetch<HistoryPoint[]>(
      `/api/stock/history?ticker=${encodeURIComponent(ticker)}&range=${range}`
    ),

  search: (q: string) =>
    apiFetch<SearchResult[]>(`/api/stock/search?q=${encodeURIComponent(q)}`),

  getProfile: (ticker: string) =>
    apiFetch<CompanyProfile | null>(`/api/stock/profile?ticker=${encodeURIComponent(ticker)}`),

  getNews: (ticker?: string) =>
    apiFetch<NewsArticle[]>(
      `/api/news${ticker ? `?ticker=${encodeURIComponent(ticker)}` : ''}`
    ),

  getMovers: () =>
    apiFetch<{ topGainers: MarketMover[]; topLosers: MarketMover[]; mostActive: MarketMover[] }>(
      '/api/market/movers'
    ),
}
