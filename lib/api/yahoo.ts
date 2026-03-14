// Yahoo Finance API client — server-side only (API routes)
// Uses yahoo-finance2 under the hood

/* eslint-disable @typescript-eslint/no-explicit-any */

export interface StockQuote {
  ticker: string
  name: string
  price: number
  previousClose: number
  change: number
  changePercent: number
  open: number
  high: number
  low: number
  volume: number
  avgVolume: number
  marketCap: number | null
  peRatio: number | null
  eps: number | null
  dividendYield: number | null
  week52High: number | null
  week52Low: number | null
  beta: number | null
  currency: string
  exchange: string
  sector: string | null
  industry: string | null
}

export interface HistoryPoint {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface SearchResult {
  ticker: string
  name: string
  exchange: string
  type: string
}

export interface CompanyProfile {
  ticker: string
  name: string
  description: string
  sector: string
  industry: string
  website: string
  employees: number | null
  ceo: string | null
  country: string
  city: string
}

export async function fetchQuote(ticker: string): Promise<StockQuote> {
  const yahooFinance = (await import('yahoo-finance2')).default

  const quoteSummary: any = await yahooFinance.quoteSummary(ticker, {
    modules: ['price', 'summaryDetail', 'defaultKeyStatistics', 'assetProfile'],
  })

  const p: any = quoteSummary.price ?? {}
  const sd: any = quoteSummary.summaryDetail ?? {}

  return {
    ticker: ticker.toUpperCase(),
    name: p.longName ?? p.shortName ?? ticker,
    price: p.regularMarketPrice ?? 0,
    previousClose: p.regularMarketPreviousClose ?? 0,
    change: p.regularMarketChange ?? 0,
    changePercent: (p.regularMarketChangePercent ?? 0) * 100,
    open: p.regularMarketOpen ?? 0,
    high: p.regularMarketDayHigh ?? 0,
    low: p.regularMarketDayLow ?? 0,
    volume: p.regularMarketVolume ?? 0,
    avgVolume: p.averageDailyVolume10Day ?? 0,
    marketCap: p.marketCap ?? null,
    peRatio: sd.trailingPE ?? null,
    eps: quoteSummary.defaultKeyStatistics?.trailingEps ?? null,
    dividendYield: sd.dividendYield ? sd.dividendYield * 100 : null,
    week52High: sd.fiftyTwoWeekHigh ?? null,
    week52Low: sd.fiftyTwoWeekLow ?? null,
    beta: sd.beta ?? null,
    currency: p.currency ?? 'USD',
    exchange: p.exchangeName ?? '',
    sector: quoteSummary.assetProfile?.sector ?? null,
    industry: quoteSummary.assetProfile?.industry ?? null,
  }
}

export async function fetchHistory(
  ticker: string,
  range: '1d' | '5d' | '1mo' | '3mo' | '6mo' | '1y' | '5y' = '1y'
): Promise<HistoryPoint[]> {
  const yahooFinance = (await import('yahoo-finance2')).default

  const intervalMap: Record<string, '1m' | '5m' | '1d' | '1wk' | '1mo'> = {
    '1d': '5m',
    '5d': '5m',
    '1mo': '1d',
    '3mo': '1d',
    '6mo': '1d',
    '1y': '1d',
    '5y': '1wk',
  }

  const result: any = await yahooFinance.chart(ticker, {
    period1: getPeriodStart(range),
    interval: intervalMap[range],
  })

  return ((result.quotes ?? []) as any[])
    .filter((q: any) => q.close !== null)
    .map((q: any) => ({
      date: (q.date instanceof Date ? q.date : new Date(q.date)).toISOString(),
      open: q.open ?? 0,
      high: q.high ?? 0,
      low: q.low ?? 0,
      close: q.close ?? 0,
      volume: q.volume ?? 0,
    }))
}

function getPeriodStart(range: string): Date {
  const now = new Date()
  switch (range) {
    case '1d': return new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000)
    case '5d': return new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000)
    case '1mo': return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
    case '3mo': return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000)
    case '6mo': return new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000)
    case '1y': return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
    case '5y': return new Date(now.getTime() - 5 * 365 * 24 * 60 * 60 * 1000)
    default: return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
  }
}

export async function searchTickers(query: string): Promise<SearchResult[]> {
  const yahooFinance = (await import('yahoo-finance2')).default

  const results: any = await yahooFinance.search(query, { quotesCount: 10, newsCount: 0 })

  return ((results.quotes ?? []) as any[])
    .filter((q: any) => q.isYahooFinance && q.quoteType === 'EQUITY')
    .map((q: any) => ({
      ticker: q.symbol,
      name: q.longname ?? q.shortname ?? q.symbol,
      exchange: q.exchange ?? '',
      type: q.quoteType ?? 'EQUITY',
    }))
}

export async function fetchProfile(ticker: string): Promise<CompanyProfile | null> {
  const yahooFinance = (await import('yahoo-finance2')).default

  try {
    const result: any = await yahooFinance.quoteSummary(ticker, {
      modules: ['assetProfile', 'price'],
    })

    const ap: any = result.assetProfile ?? {}
    const p: any = result.price ?? {}

    return {
      ticker: ticker.toUpperCase(),
      name: p.longName ?? p.shortName ?? ticker,
      description: ap.longBusinessSummary ?? '',
      sector: ap.sector ?? '',
      industry: ap.industry ?? '',
      website: ap.website ?? '',
      employees: ap.fullTimeEmployees ?? null,
      ceo: null,
      country: ap.country ?? '',
      city: ap.city ?? '',
    }
  } catch {
    return null
  }
}
