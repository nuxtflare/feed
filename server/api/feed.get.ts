import { defineEventHandler, getQuery } from "nuxt/server"

import type { FeedCategory, FeedItem, FeedResponse } from "#shared/types"

/**
 * Cached function factory backed by Cloudflare KV / edge cache. Demonstrates:
 *
 * - `defineCachedFunction` factory pattern
 * - Per-category key partitioning via `getKey`
 * - Stale-While-Revalidate (`swr: "10m"`)
 * - Semantic Cache Tags (`tags: [...]`) for instant invalidation
 */
const getCachedFeedByCategory = defineCachedFunction(
  async (category: FeedCategory): Promise<{ items: FeedItem[]; cachedAt: number }> => {
    // Artificial small delay (60ms) to emulate a remote database query or upstream fetch,
    // making the edge cache performance boost (sub-millisecond) instantly noticeable:
    await new Promise((resolve) => setTimeout(resolve, 60))

    const allItems = await getStoredFeedItems()
    const sorted = [...allItems].sort((a, b) => b.points - a.points)
    const filtered =
      category === "all" ? sorted : sorted.filter((item) => item.category === category)

    return {
      items: filtered,
      cachedAt: Date.now(),
    }
  },
  {
    name: "feed",
    getKey: (category: FeedCategory) => category || "all",
    maxAge: "1m", // Fresh for 1 minute
    swr: "10m", // Serve stale during 10m window while revalidating in background
    tags: (category: FeedCategory) => ["feed", `feed:${category || "all"}`],
  },
)

export default defineEventHandler(async (event): Promise<FeedResponse> => {
  const startTime = performance.now()
  const query = getQuery(event)
  const category = (query.category as FeedCategory) || "all"

  // Check storage to determine whether this request was served from cache
  const storage = useCacheStorage()
  const cacheKey = `feed:${category}`
  const wasCached = storage ? await storage.hasItem(cacheKey) : false

  const result = await getCachedFeedByCategory(category)
  const durationMs = Math.round(performance.now() - startTime)

  return {
    items: result.items,
    category,
    cachedAt: result.cachedAt,
    serverDurationMs: durationMs,
    source: wasCached ? "cache-hit" : "origin-compute",
  }
})
