# Search Functions Guide

A comprehensive guide to using the search functions in the Chords app.

## Overview

The search system consists of three main modules:

- **`searchActions.ts`** - User-facing search actions
- **`batchSearch.ts`** - Batch operations for multiple searches
- **`index.ts`** - Unified exports for easy importing

All functions search Ultimate Guitar for chord tabs and return filtered, deduplicated results.

---

## Quick Start

```typescript
import {
  getTopSearchResult,
  deepSearch,
  batchSearchTopResults,
} from "@/lib/search";
```

---

## Search Actions (`searchActions.ts`)

### `getTopSearchResult(term: string)`

**Purpose**: "I'm Feeling Lucky" search - gets the best result for a song.

**Parameters**:

- `term` (string) - Search term (e.g., "Wonderwall", "Hotel California")

**Returns**: `Promise<SearchResult | null>`

**Example**:

```typescript
const result = await getTopSearchResult("Wonderwall");
if (result) {
  console.log(`Found: ${result.song_name} by ${result.artist_name}`);
  console.log(`Votes: ${result.votes}, Type: ${result.type}`);
  console.log(`URL: ${result.tab_url}`);
} else {
  console.log("No results found");
}
```

**Use Cases**:

- Quick song lookup
- "I'm Feeling Lucky" buttons
- Auto-resolving song names to tabs

---

### `deepSearch(term, maxPages?, maxThreads?)`

**Purpose**: Comprehensive search across multiple pages for maximum results.

**Parameters**:

- `term` (string) - Search term
- `maxPages` (number, optional) - Maximum pages to search (default: 5)
- `maxThreads` (number, optional) - Concurrent requests (default: 3)

**Returns**: `Promise<SearchResult[]>`

**Example**:

```typescript
// Basic usage
const results = await deepSearch("Stairway to Heaven");

// Advanced usage with custom parameters
const results = await deepSearch("Beatles", 3, 2);

console.log(`Found ${results.length} results`);
results.forEach((result, index) => {
  console.log(`${index + 1}. ${result.song_name} by ${result.artist_name}`);
});
```

**Use Cases**:

- Browse all available versions of a song
- Building comprehensive search results
- Finding rare or alternative arrangements

---

## Batch Operations (`batchSearch.ts`)

### `batchSearchTopResults(terms, options?)`

**Purpose**: Search multiple terms simultaneously and get the top result for each.

**Parameters**:

- `terms` (string[]) - Array of search terms
- `options` (BatchSearchOptions, optional) - Configuration options

**Options**:

```typescript
interface BatchSearchOptions {
  maxPages?: number; // Pages per search (default: 2)
  maxThreads?: number; // Threads per search (default: 3)
  maxConcurrentSearches?: number; // Concurrent terms (default: 3)
  stopOnFirstError?: boolean; // Stop if any search fails (default: false)
}
```

**Returns**: `Promise<SearchResult[]>` - One result per successful term

**Example**:

```typescript
// Basic batch search
const terms = ["Wonderwall", "Hotel California", "Bohemian Rhapsody"];
const results = await batchSearchTopResults(terms);

console.log(`Found ${results.length} out of ${terms.length} songs:`);
results.forEach((result) => {
  console.log(`- ${result.song_name} by ${result.artist_name}`);
});

// Advanced batch search with options
const results = await batchSearchTopResults(terms, {
  maxConcurrentSearches: 2, // Be gentle on the server
  stopOnFirstError: true, // Fail fast if any search fails
  maxPages: 1, // Quick searches only
});
```

**Use Cases**:

- Playlist generation
- Bulk song resolution
- Building setlists
- Pre-loading popular songs

---

## Core Engine

### `searchMultiplePagesParallel(term, maxPages, maxThreads?)`

**Purpose**: Low-level search engine (use higher-level functions instead).

**Note**: This is the core engine. Prefer using `getTopSearchResult` or `deepSearch` for most use cases.

---

## Type Definitions

### `SearchResult`

```typescript
interface SearchResult {
  song_id: string | number;
  song_name: string;
  artist_name: string;
  type: string; // "Chords", "Tab", etc.
  votes: number;
  tab_url: string;
  // ... other properties
}
```

### `BatchSearchOptions`

```typescript
interface BatchSearchOptions {
  maxPages?: number; // Default: 2
  maxThreads?: number; // Default: 3
  maxConcurrentSearches?: number; // Default: 3
  stopOnFirstError?: boolean; // Default: false
}
```

---

## Usage Patterns

### 1. Single Song Lookup

```typescript
// Quick lookup
const song = await getTopSearchResult("Wonderwall");

// Comprehensive search
const allVersions = await deepSearch("Wonderwall", 5);
```

### 2. Playlist Creation

```typescript
const playlistSongs = [
  "Hotel California",
  "Stairway to Heaven",
  "Wonderwall",
  "Bohemian Rhapsody",
];

const tabs = await batchSearchTopResults(playlistSongs);
console.log(`Found tabs for ${tabs.length} songs`);
```

### 3. Error Handling

```typescript
try {
  const result = await getTopSearchResult("Some Song");
  if (!result) {
    console.log("Song not found");
  }
} catch (error) {
  console.error("Search failed:", error);
}
```

### 4. Server-Friendly Batch Processing

```typescript
// Large batch with server-friendly settings
const manyTerms = [...]; // 100+ terms
const results = await batchSearchTopResults(manyTerms, {
  maxConcurrentSearches: 2,  // Don't overwhelm the server
  maxPages: 1,               // Quick searches only
  stopOnFirstError: false    // Continue even if some fail
});
```

---

## Performance Tips

### 1. **Choose the Right Function**

- `getTopSearchResult` - Fastest, single result
- `deepSearch` - Comprehensive but slower
- `batchSearchTopResults` - Efficient for multiple terms

### 2. **Batch Search Settings**

- **Small batches**: `maxConcurrentSearches: 5`
- **Large batches**: `maxConcurrentSearches: 2-3`
- **Server-friendly**: `maxPages: 1`, `maxThreads: 1`

### 3. **Error Handling**

- Use `stopOnFirstError: false` for resilient batch processing
- Use `stopOnFirstError: true` for fail-fast validation

---

## Common Use Cases

### "I'm Feeling Lucky" Button

```typescript
const handleLuckySearch = async (searchTerm: string) => {
  const result = await getTopSearchResult(searchTerm);
  if (result) {
    navigateToTab(result);
  } else {
    showNotFoundMessage();
  }
};
```

### Search Results Page

```typescript
const handleSearch = async (query: string) => {
  setLoading(true);
  try {
    const results = await deepSearch(query, 3);
    setSearchResults(results);
  } finally {
    setLoading(false);
  }
};
```

### Setlist Builder

```typescript
const buildSetlist = async (songNames: string[]) => {
  setProgress(0);
  const tabs = await batchSearchTopResults(songNames, {
    maxConcurrentSearches: 3,
  });

  const foundCount = tabs.length;
  const totalCount = songNames.length;
  console.log(`Found ${foundCount}/${totalCount} songs`);

  return tabs;
};
```

---

## Troubleshooting

### No Results Found

- Check spelling in search terms
- Try broader search terms
- Use `deepSearch` instead of `getTopSearchResult`

### Slow Performance

- Reduce `maxPages` and `maxThreads`
- Use smaller `maxConcurrentSearches` for batch operations
- Consider caching frequently searched terms

### Rate Limiting

- Reduce `maxConcurrentSearches` to 1-2
- Add delays between batch operations
- Use `maxPages: 1` for faster, lighter requests

---

## Example Implementation

Here's a complete example of integrating search functions into a React component:

```typescript
import React, { useState } from 'react';
import { getTopSearchResult, deepSearch, batchSearchTopResults } from '@/lib/search';

export const SearchExample = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const quickSearch = async (term: string) => {
    setLoading(true);
    try {
      const result = await getTopSearchResult(term);
      setResults(result ? [result] : []);
    } finally {
      setLoading(false);
    }
  };

  const comprehensiveSearch = async (term: string) => {
    setLoading(true);
    try {
      const results = await deepSearch(term, 5);
      setResults(results);
    } finally {
      setLoading(false);
    }
  };

  const batchSearch = async (terms: string[]) => {
    setLoading(true);
    try {
      const results = await batchSearchTopResults(terms);
      setResults(results);
    } finally {
      setLoading(false);
    }
  };

  return (
    // Your component JSX
  );
};
```

This documentation covers all the main search functions and their practical usage patterns. Use it as a reference when implementing search functionality in your app!
