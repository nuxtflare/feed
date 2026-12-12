import type { FeedItem } from "#shared/types"

const SEED_ITEMS: FeedItem[] = [
  {
    id: "item-1",
    title: "Nuxt 5 & Nitro 3: Edge-First Universal Rendering Architecture",
    url: "https://nuxt.com",
    domain: "nuxt.com",
    author: "atinux",
    category: "tech",
    points: 142,
    commentsCount: 38,
    createdAt: Date.now() - 1000 * 60 * 25, // 25 mins ago
  },
  {
    id: "item-2",
    title: "Zero-Config Cloudflare Edge Platform: Multi-Region KV & Cache",
    url: "https://github.com/nuxtflare/nuxtflare",
    domain: "github.com",
    author: "mrkaashee",
    category: "tech",
    points: 219,
    commentsCount: 54,
    createdAt: Date.now() - 1000 * 60 * 45, // 45 mins ago
  },
  {
    id: "item-3",
    title: "Design Systems in 2026: OKLCH Color Spaces and Fluid Typography",
    url: "https://evilmartians.com",
    domain: "evilmartians.com",
    author: "sitnik",
    category: "design",
    points: 98,
    commentsCount: 19,
    createdAt: Date.now() - 1000 * 60 * 90, // 1.5 hrs ago
  },
  {
    id: "item-4",
    title: "Showcase: Real-time Collaborative Canvas running on Cloudflare Durable Objects",
    url: "https://nuxtflare.mrkaashee.workers.dev",
    domain: "nuxtflare.mrkaashee.workers.dev",
    author: "alex_dev",
    category: "showcase",
    points: 175,
    commentsCount: 42,
    createdAt: Date.now() - 1000 * 60 * 180, // 3 hrs ago
  },
  {
    id: "item-5",
    title: "Drizzle ORM RC with SQLite at the Edge: Microsecond Query Execution",
    url: "https://orm.drizzle.team",
    domain: "drizzle.team",
    author: "drizzle",
    category: "tech",
    points: 164,
    commentsCount: 29,
    createdAt: Date.now() - 1000 * 60 * 240, // 4 hrs ago
  },
  {
    id: "item-6",
    title: "Minimalist Neumorphic Micro-Interactions with Tailwind CSS v4",
    url: "https://tailwindcss.com",
    domain: "tailwindcss.com",
    author: "adamwathan",
    category: "design",
    points: 131,
    commentsCount: 22,
    createdAt: Date.now() - 1000 * 60 * 360, // 6 hrs ago
  },
  {
    id: "item-7",
    title: "Showcase: Supercharged Link-in-Bio platform powered by Cloudflare KV",
    url: "https://nuxtflare.mrkaashee.workers.dev",
    domain: "nuxtflare.mrkaashee.workers.dev",
    author: "sarah_ui",
    category: "showcase",
    points: 112,
    commentsCount: 16,
    createdAt: Date.now() - 1000 * 60 * 480, // 8 hrs ago
  },
]

const KV_KEY = "feed:persistent_items"

export async function getStoredFeedItems(): Promise<FeedItem[]> {
  try {
    const existing = await kv.get<FeedItem[]>(KV_KEY)
    if (existing && Array.isArray(existing) && existing.length > 0) {
      return existing
    }
  } catch {}

  // Initialize with seed data if empty
  try {
    await kv.set(KV_KEY, SEED_ITEMS)
  } catch {}
  return SEED_ITEMS
}

export async function upvoteFeedItem(id: string): Promise<FeedItem | null> {
  const items = await getStoredFeedItems()
  const target = items.find((i) => i.id === id)
  if (!target) return null

  target.points += 1
  try {
    await kv.set(KV_KEY, items)
  } catch {}
  return target
}

export async function addFeedItem(input: {
  title: string
  url: string
  category: "tech" | "design" | "showcase"
  author?: string
}): Promise<FeedItem> {
  const items = await getStoredFeedItems()

  let domain = ""
  try {
    domain = new URL(input.url).hostname.replace(/^www\./, "")
  } catch {
    domain = "external"
  }

  const newItem: FeedItem = {
    id: `item-${Date.now()}`,
    title: input.title.trim(),
    url: input.url.trim(),
    domain,
    author: input.author?.trim() || "anonymous",
    category: input.category,
    points: 1,
    commentsCount: 0,
    createdAt: Date.now(),
  }

  items.unshift(newItem)
  try {
    await kv.set(KV_KEY, items)
  } catch {}
  return newItem
}
