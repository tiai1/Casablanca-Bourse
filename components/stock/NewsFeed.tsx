'use client'

import { useQuery } from '@tanstack/react-query'
import { stockApi, type NewsArticle } from '@/lib/api/client'
import { Skeleton } from '@/components/ui/skeleton'
import { ExternalLink, Clock } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import { Badge } from '@/components/ui/badge'

interface NewsFeedProps {
  ticker?: string
  limit?: number
}

export function NewsFeed({ ticker, limit = 10 }: NewsFeedProps) {
  const { data: articles, isLoading, error } = useQuery({
    queryKey: ['news', ticker ?? 'market'],
    queryFn: () => stockApi.getNews(ticker),
    staleTime: 15 * 60 * 1000,
  })

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-20 w-full rounded-xl" style={{ backgroundColor: '#2a2a32' }} />
        ))}
      </div>
    )
  }

  if (error || !articles?.length) {
    return (
      <div
        className="rounded-xl border p-6 text-center"
        style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
      >
        <p className="text-sm" style={{ color: '#9ca3af' }}>
          {error ? 'Failed to load news.' : 'No news available.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {articles.slice(0, limit).map((article, i) => (
        <NewsCard key={i} article={article} />
      ))}
    </div>
  )
}

function NewsCard({ article }: { article: NewsArticle }) {
  const sentimentVariant =
    article.sentiment === 'Bullish'
      ? 'positive'
      : article.sentiment === 'Bearish'
        ? 'negative'
        : 'neutral'

  let publishedDate: Date | null = null
  try {
    // Alpha Vantage format: "20240115T130000"
    const raw = article.publishedAt
    if (raw.includes('T')) {
      publishedDate = new Date(
        `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}T${raw.slice(9, 11)}:${raw.slice(11, 13)}:${raw.slice(13, 15)}`
      )
    }
  } catch {
    // ignore
  }

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex gap-3 p-3 rounded-xl border transition-colors group"
      style={{ backgroundColor: '#222228', borderColor: '#2e2e38' }}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h4 className="text-sm font-medium text-white leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {article.title}
          </h4>
          <ExternalLink className="h-3.5 w-3.5 shrink-0 mt-0.5" style={{ color: '#9ca3af' }} />
        </div>
        {article.summary && (
          <p className="text-xs line-clamp-1 mb-1.5" style={{ color: '#9ca3af' }}>
            {article.summary}
          </p>
        )}
        <div className="flex items-center gap-2">
          <Badge variant={sentimentVariant}>{article.sentiment}</Badge>
          <span className="text-xs" style={{ color: '#6b7280' }}>{article.source}</span>
          {publishedDate && (
            <span className="text-xs flex items-center gap-1" style={{ color: '#6b7280' }}>
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(publishedDate, { addSuffix: true })}
            </span>
          )}
        </div>
      </div>
    </a>
  )
}
