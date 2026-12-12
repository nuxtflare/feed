<script setup lang="ts">
const { isSubmitOpen, closeSubmit } = useCacheInspector()
const toast = useToast()
const emit = defineEmits<{ (e: "submitted"): void }>()

const isSubmitting = ref(false)
const form = reactive({
  title: "",
  url: "",
  category: "tech" as "tech" | "design" | "showcase",
  author: "",
})

const categories = [
  { label: "Technology", value: "tech" },
  { label: "Design & UX", value: "design" },
  { label: "Showcase & Demos", value: "showcase" },
]

const handleSubmit = async () => {
  if (!form.title.trim() || !form.url.trim()) {
    toast.add({
      title: "Validation Error",
      description: "Title and URL are required.",
      color: "error",
      icon: "i-lucide-alert-circle",
    })
    return
  }

  isSubmitting.value = true
  try {
    const res = await $fetch<{ success: boolean; purgedKeys: string[] }>("/api/feed/submit", {
      method: "POST",
      body: form,
    })

    toast.add({
      title: "Story Submitted!",
      description: `Cache purged for: ${res.purgedKeys.join(", ")}`,
      color: "success",
      icon: "i-lucide-check-circle",
    })

    // Reset form
    form.title = ""
    form.url = ""
    form.author = ""
    form.category = "tech"

    closeSubmit()
    emit("submitted")
  } catch (err: any) {
    toast.add({
      title: "Submission Failed",
      description: err?.message || "Failed to submit story",
      color: "error",
      icon: "i-lucide-alert-circle",
    })
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <UModal
    v-model:open="isSubmitOpen"
    title="Submit a Link"
    description="Share an article, tool, or demo. Submissions automatically invalidate edge cache tags."
  >
    <template #body>
      <form class="space-y-4" @submit.prevent="handleSubmit">
        <div>
          <label class="text-foreground mb-1 block text-xs font-semibold">Title</label>
          <UInput
            v-model="form.title"
            placeholder="e.g. Zero-Config Cloudflare Edge Platform for Nuxt"
            class="w-full"
            required
          />
        </div>

        <div>
          <label class="text-foreground mb-1 block text-xs font-semibold">URL</label>
          <UInput
            v-model="form.url"
            type="url"
            placeholder="https://example.com/blog/article"
            class="w-full"
            required
          />
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="text-foreground mb-1 block text-xs font-semibold">Category</label>
            <USelect v-model="form.category" :items="categories" class="w-full" />
          </div>

          <div>
            <label class="text-foreground mb-1 block text-xs font-semibold"
              >Your Name / Handle</label
            >
            <UInput v-model="form.author" placeholder="e.g. alex_dev" class="w-full" />
          </div>
        </div>

        <div
          class="bg-primary/5 border-primary/20 text-primary flex items-start gap-2 rounded-lg border p-2.5 text-xs"
        >
          <UIcon name="i-lucide-zap" class="mt-0.5 size-4 shrink-0" />
          <span>
            <strong>Cache Invalidation:</strong> Submitting will trigger
            <code>purgeCacheTag('feed', `feed:${form.category}`)</code> to instantly revalidate
            cached listings on the edge.
          </span>
        </div>
      </form>
    </template>

    <template #footer>
      <div class="flex w-full items-center justify-end gap-2">
        <UButton color="neutral" variant="outline" size="sm" label="Cancel" @click="closeSubmit" />
        <UButton
          color="primary"
          size="sm"
          icon="i-lucide-send"
          label="Submit Story"
          :loading="isSubmitting"
          @click="handleSubmit"
        />
      </div>
    </template>
  </UModal>
</template>
