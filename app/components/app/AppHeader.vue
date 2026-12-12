<script setup lang="ts">
import type { CacheStatsResponse } from "#shared/types"

const { open, openSubmit } = useCacheInspector()
const toast = useToast()
const isPurging = ref(false)

const { data: cacheStats, refresh: refreshStats } = await useFetch<CacheStatsResponse>(
  "/api/cache/stats",
  {
    default: () => ({ totalKeys: 0, keys: [], tagKeys: [], driver: "" }),
  },
)

const handlePurgeAll = async () => {
  isPurging.value = true
  try {
    const res = await $fetch<{ success: boolean; purgedKeys: string[] }>("/api/cache/purge", {
      method: "POST",
      body: { pattern: "feed:*" },
    })
    toast.add({
      title: "Cache Purged",
      description: `Purged ${res.purgedKeys.length} keys from edge storage`,
      color: "success",
      icon: "i-lucide-check-circle",
    })
    await refreshStats()
  } catch (err: any) {
    toast.add({
      title: "Purge Failed",
      description: err?.message || "Failed to purge cache",
      color: "error",
      icon: "i-lucide-alert-circle",
    })
  } finally {
    isPurging.value = false
  }
}

// Expose refreshStats globally via Nuxt app
const nuxtApp = useNuxtApp()
nuxtApp.hook("app:rendered", () => {})
nuxtApp.provide("refreshCacheStats", refreshStats)
</script>

<template>
  <UHeader title="Feed">
    <template #left>
      <NuxtLink to="/" class="flex items-center gap-2 text-lg font-bold">
        <UIcon name="i-lucide-flame" class="text-primary size-5" />
        <span>Feed</span>
        <UBadge color="primary" variant="subtle" size="xs">Cloudflare Edge Cache</UBadge>
      </NuxtLink>
    </template>

    <template #right>
      <div class="flex items-center gap-2">
        <UButton
          color="neutral"
          variant="outline"
          size="sm"
          icon="i-lucide-plus"
          label="Submit"
          @click="openSubmit"
        />

        <UButton
          color="neutral"
          variant="subtle"
          size="sm"
          icon="i-lucide-database"
          label="Inspector"
          @click="open"
        >
          <template #trailing>
            <UBadge
              v-if="cacheStats?.totalKeys"
              color="primary"
              variant="solid"
              size="xs"
              class="ml-1"
            >
              {{ cacheStats.totalKeys }}
            </UBadge>
          </template>
        </UButton>

        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-lucide-trash-2"
          :loading="isPurging"
          aria-label="Purge Cache"
          title="Purge all cached feed entries (feed:*)"
          @click="handlePurgeAll"
        />

        <UButton
          to="https://github.com/nuxtflare/nuxtflare"
          target="_blank"
          color="neutral"
          variant="ghost"
          icon="i-lucide-github"
          aria-label="GitHub"
        />

        <UColorModeButton />
      </div>
    </template>
  </UHeader>
</template>
