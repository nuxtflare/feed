import { defineEventHandler } from "nuxt/server"

import type { SummaryStats } from "#shared/types"

/**
 * Demonstrates inline `rememberCache` execution with TTL. Fetches and caches high-level metrics
 * without defining an external factory.
 */
export default defineEventHandler(async (): Promise<SummaryStats> => {
  return await rememberCache("stats:summary", "5m", async () => {
    const items = await getStoredFeedItems()
    const totalPoints = items.reduce((acc, i) => acc + i.points, 0)
    const categoriesCount = items.reduce(
      (acc, i) => {
        acc[i.category] = (acc[i.category] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    return {
      totalStories: items.length,
      totalPoints,
      categoriesCount,
      calculatedAt: new Date().toISOString(),
    }
  })
})
