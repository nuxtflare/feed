<script setup lang="ts">
import type { CacheStatsResponse } from "#shared/types"

const { isOpen, close } = useCacheInspector()
const toast = useToast()
const isPurging = ref(false)

const { data: stats, refresh } = await useFetch<CacheStatsResponse>("/api/cache/stats", {
  default: () => ({ totalKeys: 0, keys: [], tagKeys: [], driver: "" }),
})

watch(isOpen, (open) => {
  if (open) refresh()
})

const purgePattern = async (pattern: string) => {
  isPurging.value = true
  try {
    const res = await $fetch<{ success: boolean; purgedKeys: string[] }>("/api/cache/purge", {
      method: "POST",
      body: { pattern },
    })
    toast.add({
      title: "Cache Purged",
      description: `Purged ${res.purgedKeys.length} matching keys: ${res.purgedKeys.join(", ") || "none"}`,
      color: "success",
      icon: "i-lucide-check-circle",
    })
    await refresh()
  } catch (err: any) {
    toast.add({
      title: "Purge Failed",
      description: err?.message || "Failed to purge",
      color: "error",
      icon: "i-lucide-alert-circle",
    })
  } finally {
    isPurging.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="isOpen"
    title="Edge Cache Storage Inspector"
    description="Inspect persistent cache keys, TTL state, and tag indexes in Cloudflare KV."
  >
    <template #body>
      <div class="space-y-5">
        <!-- Backend Info -->
        <div class="grid grid-cols-2 gap-3">
          <div class="bg-muted/50 border-default rounded-lg border p-3">
            <span class="text-muted-foreground block text-xs">Storage Backend</span>
            <span class="text-foreground mt-0.5 flex items-center gap-1.5 text-sm font-semibold">
              <UIcon name="i-lucide-database" class="text-primary size-4" />
              {{ stats?.driver }}
            </span>
          </div>

          <div class="bg-muted/50 border-default rounded-lg border p-3">
            <span class="text-muted-foreground block text-xs">Active Keys in Namespace</span>
            <span class="text-foreground mt-0.5 flex items-center gap-1.5 text-sm font-semibold">
              <UIcon name="i-lucide-key" class="text-primary size-4" />
              {{ stats?.totalKeys }} keys
            </span>
          </div>
        </div>

        <!-- Content Cache Keys -->
        <div>
          <div class="mb-2 flex items-center justify-between">
            <h4 class="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Cached Function Keys ({{ stats?.keys.length || 0 }})
            </h4>
            <UButton
              color="neutral"
              variant="ghost"
              size="xs"
              icon="i-lucide-refresh-cw"
              :loading="isPurging"
              @click="refresh"
            >
              Refresh
            </UButton>
          </div>

          <div
            v-if="stats?.keys && stats.keys.length > 0"
            class="max-h-48 space-y-1.5 overflow-y-auto"
          >
            <div
              v-for="key in stats.keys"
              :key="key"
              class="bg-muted/30 border-default/80 flex items-center justify-between rounded-md border px-3 py-2 font-mono text-xs"
            >
              <div class="flex items-center gap-2 truncate">
                <UIcon name="i-lucide-file-code" class="text-primary size-3.5 shrink-0" />
                <span class="text-foreground truncate font-medium">{{ key }}</span>
              </div>
              <UButton
                color="error"
                variant="ghost"
                size="xs"
                icon="i-lucide-trash-2"
                title="Purge this key"
                @click="purgePattern(key)"
              />
            </div>
          </div>
          <p v-else class="text-muted-foreground py-2 text-xs italic">
            No cached keys found. Switch categories or refresh the feed to populate cache!
          </p>
        </div>

        <!-- Semantic Tag Index Keys -->
        <div>
          <h4 class="text-muted-foreground mb-2 text-xs font-semibold tracking-wider uppercase">
            Semantic Tag Indexes ({{ stats?.tagKeys.length || 0 }})
          </h4>
          <div
            v-if="stats?.tagKeys && stats.tagKeys.length > 0"
            class="max-h-36 space-y-1.5 overflow-y-auto"
          >
            <div
              v-for="tag in stats.tagKeys"
              :key="tag"
              class="bg-primary/5 border-primary/20 text-primary flex items-center justify-between rounded-md border px-3 py-1.5 font-mono text-xs"
            >
              <div class="flex items-center gap-2 truncate">
                <UIcon name="i-lucide-tag" class="size-3.5 shrink-0" />
                <span class="truncate font-medium">{{ tag }}</span>
              </div>
              <UBadge color="primary" variant="subtle" size="xs">Tag Index</UBadge>
            </div>
          </div>
          <p v-else class="text-muted-foreground py-1 text-xs italic">
            Tag indexes are created automatically when functions are cached with tags.
          </p>
        </div>

        <!-- Explainer -->
        <div
          class="bg-muted/40 border-default/60 text-muted-foreground rounded-lg border p-3 text-xs"
        >
          <p class="text-foreground mb-1 flex items-center gap-1.5 font-semibold">
            <UIcon name="i-lucide-info" class="text-primary size-4" />
            How NuxtFlare Edge Caching Works
          </p>
          <p>
            When <code>defineCachedFunction</code> executes, data is written into Cloudflare KV with
            TTL metadata. Semantic tags create index sets like <code>_tag:feed</code>, enabling
            <code>purgeCacheTag()</code> to invalidate hundreds of keys simultaneously across 300+
            edge locations.
          </p>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-between">
        <UButton
          color="error"
          variant="subtle"
          size="sm"
          icon="i-lucide-trash-2"
          label="Purge All Cache"
          :loading="isPurging"
          @click="purgePattern('*')"
        />
        <UButton color="neutral" variant="outline" size="sm" label="Close" @click="close" />
      </div>
    </template>
  </UModal>
</template>
