import { createError, defineEventHandler, readBody } from "nuxt/server"

export default defineEventHandler(async (event) => {
  const body = await readBody<{ title?: string; url?: string; category?: string; author?: string }>(
    event,
  )

  if (!body?.title?.trim() || !body?.url?.trim()) {
    throw createError({ statusCode: 400, statusMessage: "Title and URL are required" })
  }

  const category = (
    ["tech", "design", "showcase"].includes(body.category ?? "") ? body.category : "tech"
  ) as "tech" | "design" | "showcase"

  const newItem = await addFeedItem({
    title: body.title!,
    url: body.url!,
    category,
    author: body.author || "community",
  })

  // Purge tags so newly submitted items appear immediately in cached feeds:
  const purgedKeys = await purgeCacheTag("feed", "feed:all", `feed:${category}`)

  return {
    success: true,
    item: newItem,
    purgedKeys,
  }
})
