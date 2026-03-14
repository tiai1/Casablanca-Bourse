// Alpha Vantage API client — server-side only (API routes)

const BASE_URL = 'https://www.alphavantage.co/query'

export interface NewsArticle {
  title: string
  url: string
  summary: string
  source: string
  publishedAt: string
  sentiment: 'Bullish' | 'Bearish' | 'Neutral'
  sentimentScore: number
  tickers: string[]
  image?: string
}

export async function fetchNewsSentiment(
  ticker?: string,
  limit = 20
): Promise<NewsArticle[]> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY
  if (!apiKey) {
    console.warn('ALPHA_VANTAGE_API_KEY not set, returning empty news')
    return []
  }

  const params = new URLSearchParams({
    function: 'NEWS_SENTIMENT',
    apikey: apiKey,
    limit: String(limit),
    sort: 'LATEST',
  })

  if (ticker) {
    params.set('tickers', ticker.toUpperCase())
  }

  try {
    const res = await fetch(`${BASE_URL}?${params}`, { next: { revalidate: 900 } })
    if (!res.ok) return []

    const data = await res.json()
    if (!data.feed) return []

    return data.feed.slice(0, limit).map((item: Record<string, unknown>) => {
      const overallSentiment = (item.overall_sentiment_label as string) ?? 'Neutral'
      const sentimentScore = parseFloat(String(item.overall_sentiment_score ?? 0))

      let sentiment: 'Bullish' | 'Bearish' | 'Neutral' = 'Neutral'
      if (overallSentiment.includes('Bullish')) sentiment = 'Bullish'
      else if (overallSentiment.includes('Bearish')) sentiment = 'Bearish'

      const tickerSentiments = (item.ticker_sentiment as Array<{ ticker: string }>) ?? []

      return {
        title: item.title as string,
        url: item.url as string,
        summary: item.summary as string,
        source: item.source as string,
        publishedAt: item.time_published as string,
        sentiment,
        sentimentScore,
        tickers: tickerSentiments.map((t) => t.ticker),
        image: (item.banner_image as string) || undefined,
      }
    })
  } catch (err) {
    console.error('Alpha Vantage news fetch error:', err)
    return []
  }
}

export async function fetchMarketMovers(): Promise<{
  topGainers: MarketMover[]
  topLosers: MarketMover[]
  mostActive: MarketMover[]
}> {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY
  if (!apiKey) {
    return { topGainers: [], topLosers: [], mostActive: [] }
  }

  const params = new URLSearchParams({
    function: 'TOP_GAINERS_LOSERS',
    apikey: apiKey,
  })

  try {
    const res = await fetch(`${BASE_URL}?${params}`, { next: { revalidate: 300 } })
    if (!res.ok) return { topGainers: [], topLosers: [], mostActive: [] }

    const data = await res.json()

    const mapMover = (item: Record<string, unknown>): MarketMover => ({
      ticker: item.ticker as string,
      price: parseFloat(String(item.price ?? 0)),
      change: parseFloat(String(item.change_amount ?? 0)),
      changePercent: parseFloat(String((item.change_percentage as string)?.replace('%', '') ?? 0)),
      volume: parseInt(String(item.volume ?? 0), 10),
    })

    return {
      topGainers: (data.top_gainers ?? []).slice(0, 5).map(mapMover),
      topLosers: (data.top_losers ?? []).slice(0, 5).map(mapMover),
      mostActive: (data.most_actively_traded ?? []).slice(0, 5).map(mapMover),
    }
  } catch (err) {
    console.error('Alpha Vantage movers fetch error:', err)
    return { topGainers: [], topLosers: [], mostActive: [] }
  }
}

export interface MarketMover {
  ticker: string
  price: number
  change: number
  changePercent: number
  volume: number
}
