# Search Guide

This guide covers all search functionality in the Chords app, including search functions, components, and implementation details.

## Table of Contents

- [Search Functions](#search-functions)
- [Search Components](#search-components)
- [Search Implementation](#search-implementation)
- [SongListItem Component](#songlistitem-component)

---

<details>
<summary><h2 id="search-functions">Search Functions</h2></summary>

### Overview

The search system consists of three main modules:

- **`basicSearchService.ts`** - Basic search service with quick and comprehensive search actions
- **`batchSearch.ts`** - Batch operations for multiple searches
- **`index.ts`** - Unified exports for easy importing

All functions search Ultimate Guitar for chord tabs and return filtered, deduplicated results.

### Quick Start

```typescript
import {
  getTopSearchResult,
  deepSearch,
  batchSearchTopResults,
} from "@/lib/search";
```

### Basic Search Service (`basicSearchService.ts`)

#### `getTopSearchResult(term: string)`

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

#### `deepSearch(term: string, limit?: number)`

**Purpose**: Returns multiple filtered results for detailed searching.

**Parameters**:

- `term` (string) - Search term
- `limit` (number, optional) - Maximum results to return (default: 20)

**Returns**: `Promise<SearchResult[]>`

**Features**:

- Returns multiple results sorted by quality
- Filters out duplicates and low-quality results
- Respects the limit parameter

**Example**:

```typescript
const results = await deepSearch("Hotel California", 10);
results.forEach((result) => {
  console.log(
    `${result.song_name} by ${result.artist_name} (${result.votes} votes)`
  );
});
```

#### `performSearch(term: string)`

**Purpose**: New comprehensive search function that provides more control.

**Parameters**:

- `term` (string) - Search term

**Returns**: `Promise<SearchResult[]>`

**Usage**:

```typescript
const results = await performSearch("Stairway to Heaven");
console.log(`Found ${results.length} results`);
```

### Batch Search (`batchSearch.ts`)

#### `batchSearchTopResults(terms: string[])`

**Purpose**: Searches for multiple songs efficiently in a single operation.

**Parameters**:

- `terms` (string[]) - Array of search terms

**Returns**: `Promise<SearchResult[]>`

**Features**:

- Processes searches concurrently for speed
- Returns top result for each term
- Filters out null results automatically

**Example**:

```typescript
const searchTerms = ["Wonderwall", "Hotel California", "Stairway to Heaven"];
const results = await batchSearchTopResults(searchTerms);

results.forEach((result) => {
  console.log(`${result.song_name} by ${result.artist_name}`);
});
```

### Types

#### `SearchResult`

```typescript
interface SearchResult {
  artist_name: string;
  song_name: string;
  tab_url: string;
  type: string; // "Chords", "Tab", etc.
  votes: number;
  rating: number;
  part?: string;
  version?: number;
  // ... other Ultimate Guitar fields
}
```

### Error Handling

All search functions include proper error handling:

```typescript
try {
  const result = await getTopSearchResult("Invalid Song Name");
  if (!result) {
    console.log("No results found");
  }
} catch (error) {
  console.error("Search failed:", error);
}
```

### Performance Notes

- **Rate Limiting**: Functions include built-in delays to respect Ultimate Guitar's rate limits
- **Caching**: Search suggestions and results are cached for one week
- **Batch Operations**: Use `batchSearchTopResults` for multiple searches to improve performance

</details>

---

<details>
<summary><h2 id="search-components">Search Components</h2></summary>

### SearchStateDisplay

Displays the current search state and handles various UI states.

**Props:**

```typescript
interface SearchStateDisplayProps {
  searchState: SearchState;
  results: SearchResult[];
  isLoading: boolean;
  error?: string;
}
```

**Features:**

- Loading indicators
- Empty state handling
- Error state display
- Results pagination

**Usage:**

```typescript
<SearchStateDisplay
  searchState={searchState}
  results={results}
  isLoading={loading}
  error={error}
/>
```

### SearchInput

Handles user input and search triggering.

**Props:**

```typescript
interface SearchInputProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  debounceMs?: number;
}
```

### SearchFilters

Provides filtering options for search results.

**Features:**

- Search type selection
- Result sorting options
- Advanced filters

</details>

---

<details>
<summary><h2 id="search-implementation">Search Implementation</h2></summary>

### Architecture

The search system follows a layered architecture:

```
UI Components (SearchStateDisplay, SearchInput)
    ↓
Search Hooks (useSearch, useSearchState)
    ↓
Search Services (searchService)
    ↓
Data Layer (databaseService, Firebase)
```

### State Management

Search state is managed using React Context and hooks:

```typescript
const { searchState, performSearch, clearSearch, searchHistory } = useSearch();
```

### Performance Optimization

- **Debouncing**: Input debouncing prevents excessive API calls
- **Caching**: Search suggestions and results are cached locally for one week
- **Pagination**: Large result sets are paginated
- **Lazy Loading**: Results load incrementally

### Error Handling

The search system includes comprehensive error handling:

- Network connectivity issues
- Invalid search queries
- Service timeouts
- Rate limiting

</details>

---

<details>
<summary><h2 id="songlistitem-component">SongListItem Component</h2></summary>

### Overview

`SongListItem` renders individual songs with cover images and basic actions. It's used throughout the app for consistent song presentation.

### Props

```typescript
interface SongListItemProps {
  item: TabResult;
  onPress?: (item: TabResult) => void;
  onAddPress?: (item: TabResult) => void;
  onMenuPress?: (item: TabResult) => void;
  isLiked?: boolean;
}
```

### Usage Example

```typescript
<SongListItem item={song} onPress={handleSongPress} />
```

</details>
