import { defineEventHandler, readBody } from "nuxt/server"

export default defineEventHandler(async (event) => {
  const body = await readBody<{ pattern?: string }>(event).catch(() => ({ pattern: undefined }))
  const pattern = body?.pattern || "feed:*"

  // Purge by pattern or clear entire cache
  const purgedKeys = await purgeCache(pattern)

  return {
    success: true,
    pattern,
    purgedKeys,
    count: purgedKeys.length,
    timestamp: new Date().toISOString(),
  }
})
