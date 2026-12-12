# Feed — Cloudflare Edge Cache Template

A high-performance developer news feed template for **Nuxt 5**, **Nuxt UI v4**, and **Cloudflare Workers**, showcasing **NuxtFlare Edge Cache**, **Stale-While-Revalidate (SWR)**, and **Semantic Cache Tag Invalidation**.

Powered by [NuxtFlare](https://nuxtflare.mrkaashee.workers.dev).

## What This Template Demonstrates

- **`defineCachedFunction`**: Factory-pattern memoized queries with per-category argument keys (`getKey`).
- **Stale-While-Revalidate (`swr: "10m"`)**: Instant sub-millisecond edge response times while background workers silently fetch fresh updates.
- **Semantic Tag Invalidation (`purgeCacheTag`)**: Upvoting an item or submitting a link instantly purges related cache tags across 300+ Cloudflare edge locations.
- **Inline Caching (`rememberCache`)**: Direct fetch-and-cache with TTL for high-level metrics without separate function factories.
- **Cache Storage Inspector (`useCacheStorage`)**: Real-time inspection of active keys and tag indexes in KV storage.

## Quick Start

### 1. Install dependencies

```bash
vp i
# or: pnpm install
```

### 2. Start Development Server

```bash
vpr dev
# or: pnpm dev
```

### 3. Deploy to Cloudflare Workers

```bash
vpx nf deploy
```

## Documentation

- [NuxtFlare Edge Cache Documentation](https://nuxtflare.mrkaashee.workers.dev/docs/primitives/cache)
- [Nuxt Documentation](https://nuxt.com/docs)
- [Nuxt UI](https://ui.nuxt.com)
