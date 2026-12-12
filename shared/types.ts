export type FeedCategory = "all" | "tech" | "design" | "showcase"

export interface FeedItem {
  id: string
  title: string
  url: string
  domain: string
  author: string
  category: "tech" | "design" | "showcase"
  points: number
  commentsCount: number
  createdAt: number
}

export interface FeedResponse {
  items: FeedItem[]
  category: FeedCategory
  cachedAt: number
  serverDurationMs: number
  source: "cache-hit" | "origin-compute"
}

export interface CacheStatsResponse {
  totalKeys: number
  keys: string[]
  tagKeys: string[]
  driver: string
}

export interface SummaryStats {
  totalStories: number
  totalPoints: number
  categoriesCount: Record<string, number>
  calculatedAt: string
}
