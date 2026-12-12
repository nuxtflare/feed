import pkg from "./package.json" with { type: "json" }

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2026-10-10",
  css: ["~/assets/css/main.css"],

  modules: ["@nuxt/ui", "nuxtflare"],

  // Enable Cloudflare edge primitives:
  flare: {
    workerName: "feed",
    cache: true, // Cloudflare Edge Cache + KV persistence
    kv: true, // Cloudflare KV distributed store
  },

  runtimeConfig: { public: { version: pkg.version } },
})
