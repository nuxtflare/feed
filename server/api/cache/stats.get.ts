import { defineEventHandler } from "nuxt/server"

import type { CacheStatsResponse } from "#shared/types"

export default defineEventHandler(async (): Promise<CacheStatsResponse> => {
  const storage = useCacheStorage()
  if (!storage) {
    return { totalKeys: 0, keys: [], tagKeys: [], driver: "unavailable" }
  }

  // Retrieve all keys in the cache namespace
  const allKeys: string[] = (await storage.getKeys()) || []

  const contentKeys = allKeys.filter((k) => !k.startsWith("_tag:"))
  const tagKeys = allKeys.filter((k) => k.startsWith("_tag:"))

  return {
    totalKeys: allKeys.length,
    keys: contentKeys,
    tagKeys,
    driver: import.meta.dev ? "Local Filesystem (.data/cache)" : "Cloudflare KV",
  }
})
