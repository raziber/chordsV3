# New Perform Search Module Documentation

## Overview

The `newPerformSearch.ts` module provides functionality for searching and retrieving song data from Ultimate Guitar. It implements a robust search system with parallel processing, result filtering, and deduplication capabilities.

## Module Structure

### Interfaces

#### `PerformSearchCallbacks`

Interface defining optional callback functions for search operations:

- `setIsSearching?: (isSearching: boolean) => void` - Callback to indicate search status
- `setError?: (error: string | null) => void` - Callback for error handling
- `onBlurInput?: () => void` - Callback for input blur events
- `onDismissKeyboard?: () => void` - Callback for keyboard dismissal

### Core Functions

#### `fetchSearchSinglePageHtml(term: string, page: number): Promise<string | null>`

**Purpose**: Fetches raw HTML content from Ultimate Guitar search results for a specific page.

**Parameters**:

- `term` (string): The search query term
- `page` (number): Page number to fetch (1-based)

**Returns**: Promise resolving to HTML string or null if error occurs

**Features**:

- URL encodes search terms properly
- Handles HTTP errors gracefully
- Returns null on network failures with error logging

**Example**:

```typescript
const html = await fetchSearchSinglePageHtml("wonderwall", 1);
```

#### `extractResultsFromHtml(htmlContent: string): SearchResult[] | null`

**Purpose**: Extracts structured JSON data from Ultimate Guitar's HTML response.

**Parameters**:

- `htmlContent` (string): Raw HTML content from search results page

**Returns**: Array of SearchResult objects or null if extraction fails

**Features**:

- Parses embedded JSON from HTML using `extractJsonFromHtml` utility
- Handles multiple JSON structure formats (`store.page.data.results`, `results`, or root array)
- Validates that results are in array format
- Comprehensive error handling with logging

#### `filterResults(data: SearchResult[]): SearchResult[]`

**Purpose**: Filters search results to remove unwanted content types.

**Parameters**:

- `data` (SearchResult[]): Raw search results to filter

**Returns**: Filtered array of SearchResult objects

**Filtering Rules**:

- Removes items with `marketing_type` (promotional content)
- Excludes specific tab types: "Pro", "Power", "Drum Tabs", "Video"
- Only keeps standard guitar tabs and chord charts

#### `uniqueSongIdsByMostVotes(data: SearchResult[]): SearchResult[]`

**Purpose**: Deduplicates results by song ID, keeping the version with the highest vote count.

**Parameters**:

- `data` (SearchResult[]): Array of search results to deduplicate

**Returns**: Array with unique songs, each represented by their highest-voted version

**Algorithm**:

1. Uses Map to track unique song IDs
2. For each duplicate song ID, compares vote counts
3. Keeps the version with the most votes
4. Handles missing vote counts (defaults to 0)

#### `searchSinglePageNoDedupe(term: string, page: number): Promise<SearchResult[] | null>`

**Purpose**: Performs a complete search operation for a single page without deduplication.

**Parameters**:

- `term` (string): Search query
- `page` (number): Page number to search

**Returns**: Promise resolving to filtered SearchResult array or null on error

**Process Flow**:

1. Fetches HTML content
2. Extracts JSON data
3. Applies content filters
4. Returns processed results

#### `searchMultiplePagesParallel(term: string, maxPages: number, maxThreads?: number): Promise<SearchResult[]>`

**Purpose**: Main export function that performs parallel multi-page searches with deduplication.

**Parameters**:

- `term` (string): Search query term
- `maxPages` (number): Maximum number of pages to fetch
- `maxThreads` (number, optional): Maximum concurrent requests (default: 3)

**Returns**: Promise resolving to deduplicated array of SearchResult objects

**Features**:

- **Parallel Processing**: Fetches multiple pages concurrently
- **Thread Limiting**: Respects maxThreads to avoid overwhelming the server
- **Batch Processing**: Processes pages in batches based on thread limit
- **Error Resilience**: Continues processing even if some pages fail
- **Deduplication**: Applies uniqueSongIdsByMostVotes to final results
- **Input Validation**: Returns empty array for invalid inputs

**Performance Characteristics**:

- Optimized for speed with parallel requests
- Memory efficient with batch processing
- Server-friendly with configurable concurrency limits

## Usage Examples

### Basic Single Page Search

```typescript
import { searchMultiplePagesParallel } from "./newPerformSearch";

// Search first page only
const results = await searchMultiplePagesParallel("hotel california", 1);
```

### Multi-Page Search with Custom Threading

```typescript
// Search 5 pages with maximum 2 concurrent requests
const results = await searchMultiplePagesParallel("stairway to heaven", 5, 2);
```

### Error Handling

```typescript
const callbacks: PerformSearchCallbacks = {
  setIsSearching: (searching) => console.log(`Searching: ${searching}`),
  setError: (error) => console.error(`Search error: ${error}`),
};

try {
  const results = await searchMultiplePagesParallel("song title", 3);
  if (results.length === 0) {
    console.log("No results found");
  }
} catch (error) {
  console.error("Search failed:", error);
}
```

## Dependencies

- `extractJsonFromHtml` - Utility function for parsing JSON from HTML
- `SearchResult` type from `@/types/search` - TypeScript interface for search results

## Performance Considerations

1. **Concurrency Limiting**: Default maxThreads of 3 prevents server overload
2. **Batch Processing**: Pages processed in batches to manage memory usage
3. **Early Returns**: Functions return null/empty arrays on invalid inputs
4. **Error Isolation**: Individual page failures don't stop the entire search

## Error Handling Strategy

- **Network Errors**: Logged and handled gracefully, returning null
- **Parse Errors**: JSON parsing failures logged with detailed error information
- **Invalid Data**: Non-array results filtered out with warnings
- **Missing Data**: Functions handle missing or undefined values safely

## Future Enhancements

Potential improvements could include:

- Caching mechanisms for repeated searches
- Progressive result streaming for large searches
- Configurable filtering options
- Search result ranking algorithms
- Rate limiting implementation

## Related Files

- `extractJsonFromHtml.ts` - JSON extraction utility
- `@/types/search.ts` - SearchResult type definitions
- Ultimate Guitar API integration modules
