# Caching Guide

This guide explains the caching infrastructure used in the Chords app. The cache layer is built on top of `AsyncStorage` and provides a small API for storing and retrieving JSON data with optional expiration.

## Table of Contents

- [Quick Start](#quick-start)
- [API](#api)
- [Usage Notes](#usage-notes)

---

## Quick Start

```typescript
import CacheService from "@/services/cacheService";

// Save a value for one hour
await CacheService.setItem("recent-tracks", data, 60 * 60 * 1000);

// Later in the app
const cached = await CacheService.getItem<Track[]>("recent-tracks");
if (cached) {
  // use cached value
}
```

## API

### `setItem(key, value, ttl?)`
Stores any JSON-serialisable `value` under `key`. When `ttl` is provided (in milliseconds), the entry expires after that time.

### `getItem(key)`
Returns the stored value or `null` if it does not exist or has expired.

### `removeItem(key)`
Deletes the entry associated with `key`.

### `clear()`
Clears all cached entries.

## Usage Notes

- The cache is global and backed by `AsyncStorage`, so data persists between app sessions.
- Expired values are automatically removed when accessed via `getItem`.
- Use caching for expensive or rate‑limited network requests to improve performance and offline behaviour.
- A **Clear Cache** option is available on the Profile screen under Support.
