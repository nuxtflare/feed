<script setup lang="ts">
import type { FeedCategory, FeedItem, FeedResponse, SummaryStats } from "#shared/types"

useSeoMeta({
  title: "Feed — Cloudflare Edge Cache & SWR",
  description:
    "High-performance developer news feed template powered by Nuxt 5, NuxtFlare, and Cloudflare KV Edge Cache.",
})

const toast = useToast()
const { openSubmit, open } = useCacheInspector()

const currentCategory = ref<FeedCategory>("all")
const upvotingIds = ref<Set<string>>(new Set())

// Categories configuration
const categories = [
  { label: "All Stories", value: "all", icon: "i-lucide-flame" },
  { label: "Technology", value: "tech", icon: "i-lucide-cpu" },
  { label: "Design", value: "design", icon: "i-lucide-palette" },
  { label: "Showcase", value: "showcase", icon: "i-lucide-sparkles" },
]

// 1. Fetch feed with category parameter (backed by defineCachedFunction on the server)
const {
  data: feedData,
  pending,
  refresh: refreshFeed,
} = await useFetch<FeedResponse>(() => `/api/feed?category=${currentCategory.value}`, {
  watch: [currentCategory],
  default: () => ({
    items: [],
    category: "all",
    cachedAt: 0,
    serverDurationMs: 0,
    source: "origin-compute",
  }),
})

// 2. Fetch high-level summary stats (backed by inline rememberCache on the server)
const { data: summaryStats, refresh: refreshSummary } = await useFetch<SummaryStats>(
  "/api/stats/summary",
  {
    default: () => ({
      totalStories: 0,
      totalPoints: 0,
      categoriesCount: {},
      calculatedAt: "",
    }),
  },
)

// Handle upvoting
const handleUpvote = async (item: FeedItem) => {
  if (upvotingIds.value.has(item.id)) return
  upvotingIds.value.add(item.id)

  // Optimistic UI update
  item.points += 1

  try {
    const res = await $fetch<{ success: boolean; item: FeedItem; purgedKeys: string[] }>(
      "/api/feed/upvote",
      {
        method: "POST",
        body: { id: item.id },
      },
    )

    toast.add({
      title: "Upvoted!",
      description: `Cache purged for tags: ${res.purgedKeys.join(", ") || "feed"}`,
      color: "success",
      icon: "i-lucide-arrow-big-up",
    })

    // Refresh feed to show fresh order from server
    await refreshFeed()
    await refreshSummary()
  } catch (err: any) {
    // Rollback optimistic update
    item.points -= 1
    toast.add({
      title: "Upvote Failed",
      description: err?.message || "Failed to register upvote",
      color: "error",
      icon: "i-lucide-alert-circle",
    })
  } finally {
    upvotingIds.value.delete(item.id)
  }
}

// Time formatting helper
const timeAgo = (timestamp: number) => {
  const diffMinutes = Math.floor((Date.now() - timestamp) / (1000 * 60))
  if (diffMinutes < 1) return "just now"
  if (diffMinutes < 60) return `${diffMinutes}m ago`
  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`
  return `${Math.floor(diffHours / 24)}d ago`
}

const getCategoryColor = (cat: string) => {
  switch (cat) {
    case "tech":
      return "primary"
    case "design":
      return "success"
    case "showcase":
      return "warning"
    default:
      return "neutral"
  }
}
</script>

<template>
  <UMain>
    <UContainer class="max-w-4xl space-y-6 py-8">
      <!-- Hero / Cache Stats Bar -->
      <UCard variant="subtle">
        <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div class="space-y-1">
            <div class="flex items-center gap-2">
              <h1
                class="text-foreground flex items-center gap-2 text-xl font-bold tracking-tight sm:text-2xl"
              >
                <UIcon name="i-lucide-flame" class="text-primary size-6" />
                Developer Feed
              </h1>
              <UBadge
                :color="feedData?.source === 'cache-hit' ? 'success' : 'warning'"
                variant="subtle"
                size="sm"
                class="font-semibold tracking-wide uppercase"
              >
                {{ feedData?.source === "cache-hit" ? "⚡ Edge Cache Hit" : "🐢 Origin Compute" }}
              </UBadge>
            </div>
            <p class="text-muted-foreground text-sm">
              Powered by Cloudflare KV, <code>defineCachedFunction</code>, and instant tag
              invalidation.
            </p>
          </div>

          <!-- Performance Metric Pill -->
          <div class="flex items-center gap-3">
            <div class="border-default text-right sm:border-r sm:pr-4">
              <span class="text-muted-foreground block font-mono text-xs">Response Time</span>
              <span
                class="font-mono text-base font-bold"
                :class="feedData?.serverDurationMs <= 5 ? 'text-success' : 'text-foreground'"
              >
                {{ feedData?.serverDurationMs }}ms
              </span>
            </div>

            <div class="text-right">
              <span class="text-muted-foreground block font-mono text-xs">Total Stories</span>
              <span class="text-foreground font-mono text-base font-bold">
                {{ summaryStats?.totalStories || 0 }}
              </span>
            </div>
          </div>
        </div>

        <!-- How caching works snippet -->
        <template #footer>
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="flex items-center gap-4">
              <span class="flex items-center gap-1">
                <UIcon name="i-lucide-clock" class="text-primary size-3.5" />
                TTL: <strong>1m</strong>
              </span>
              <span class="flex items-center gap-1">
                <UIcon name="i-lucide-refresh-cw" class="text-success size-3.5" />
                SWR: <strong>10m</strong>
              </span>
              <span class="flex items-center gap-1">
                <UIcon name="i-lucide-tags" class="text-warning size-3.5" />
                Tags: <code>feed</code>, <code>feed:{{ currentCategory }}</code>
              </span>
            </div>

            <div class="flex items-center gap-2">
              <UButton
                label="Inspect KV Storage"
                color="neutral"
                variant="link"
                size="xs"
                icon="i-lucide-database"
                @click="open"
              />
            </div>
          </div>
        </template>
      </UCard>

      <!-- Category Filter Tabs & Refresh -->
      <UDashboardToolbar>
        <div class="flex items-center gap-1 overflow-x-auto sm:gap-2">
          <UButton
            v-for="cat in categories"
            :key="cat.value"
            :color="currentCategory === cat.value ? 'primary' : 'neutral'"
            :variant="currentCategory === cat.value ? 'solid' : 'ghost'"
            size="sm"
            :icon="cat.icon"
            :label="cat.label"
            @click="currentCategory = cat.value as FeedCategory"
          />
        </div>

        <div class="flex items-center gap-2">
          <UButton
            label="Refresh"
            color="neutral"
            variant="outline"
            size="sm"
            icon="i-lucide-refresh-cw"
            :loading="pending"
            @click="refreshFeed"
          />

          <UButton
            label="Submit"
            color="primary"
            size="sm"
            icon="i-lucide-plus"
            @click="openSubmit"
          />
        </div>
      </UDashboardToolbar>

      <!-- Feed Items List -->
      <div v-if="feedData?.items && feedData.items.length > 0" class="space-y-3">
        <UCard v-for="(item, index) in feedData.items" :key="item.id">
          <div class="group flex items-start gap-3 transition-all hover:shadow-sm sm:gap-4">
            <!-- Upvote Button -->
            <UButton
              icon="i-lucide-arrow-big-up"
              :label="String(item.points)"
              :disabled="upvotingIds.has(item.id)"
              @click="handleUpvote(item)"
            />

            <!-- Item Details -->
            <div class="min-w-0 flex-1 space-y-1.5">
              <div class="flex flex-wrap items-baseline gap-2">
                <NuxtLink
                  :to="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="text-foreground hover:text-primary line-clamp-2 text-base font-semibold transition-colors"
                >
                  {{ item.title }}
                </NuxtLink>

                <NuxtLink
                  :to="`https://${item.domain}`"
                  target="_blank"
                  class="text-muted-foreground inline-flex shrink-0 items-center gap-1 font-mono text-xs hover:underline"
                >
                  ({{ item.domain }})
                  <UIcon name="i-lucide-external-link" class="size-3" />
                </NuxtLink>
              </div>

              <!-- Meta row -->
              <div class="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                <UBadge
                  :color="getCategoryColor(item.category)"
                  variant="subtle"
                  size="xs"
                  class="capitalize"
                >
                  {{ item.category }}
                </UBadge>

                <span>by <strong class="text-foreground">{{ item.author }}</strong></span>
                <span>•</span>
                <span>{{ timeAgo(item.createdAt) }}</span>
                <span>•</span>
                <span class="flex items-center gap-1">
                  <UIcon name="i-lucide-message-square" class="size-3" />
                  {{ item.commentsCount }} comments
                </span>
              </div>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Empty State -->
      <div
        v-else-if="!pending"
        class="border-border bg-muted/20 rounded-xl border border-dashed py-12 text-center"
      >
        <UIcon name="i-lucide-inbox" class="text-muted-foreground mx-auto mb-2 size-10" />
        <h3 class="text-foreground text-sm font-semibold">No stories in this category</h3>
        <p class="text-muted-foreground mt-1 text-xs">Be the first to submit an article!</p>
        <UButton
          color="primary"
          size="sm"
          icon="i-lucide-plus"
          label="Submit Story"
          class="mt-4"
          @click="openSubmit"
        />
      </div>

      <!-- Educational Footer / Architecture Card -->
      <div class="grid grid-cols-1 gap-4 pt-4 md:grid-cols-3">
        <UPageCard
          icon="i-lucide-sparkles"
          title="defineCachedFunction"
          description="Factory pattern memoizes queries per-category in Cloudflare KV with TTL and arguments support."
        />
        <UPageCard
          icon="i-lucide-refresh-cw"
          title="Stale-While-Revalidate (SWR)"
          description="Stale data returns in sub-millisecond edge time while background promises fetch fresh updates."
        />
        <UPageCard
          icon="i-lucide-tags"
          title="purgeCacheTag()"
          description="Upvoting or submitting an item immediately invalidates tagged feeds across all 300+ global edge locations."
        />
      </div>
    </UContainer>

    <!-- Modals -->
    <CacheInspectorModal />
    <SubmitStoryModal
      @submitted="
        () => {
          refreshFeed()
          refreshSummary()
        }
      "
    />
  </UMain>
</template>
