import { createError, defineEventHandler, readBody } from "nuxt/server"

export default defineEventHandler(async (event) => {
  const body = await readBody<{ id?: string }>(event)
  const id = body?.id

  if (!id) {
    throw createError({ statusCode: 400, statusMessage: "Item id is required" })
  }

  const updatedItem = await upvoteFeedItem(id)
  if (!updatedItem) {
    throw createError({ statusCode: 404, statusMessage: "Item not found" })
  }

  // Invalidate semantic tags so cached lists immediately reflect the updated points:
  const purgedKeys = await purgeCacheTag("feed", "feed:all", `feed:${updatedItem.category}`)

  return {
    success: true,
    item: updatedItem,
    purgedKeys,
  }
})
