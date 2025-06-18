// Core search engine
export { searchMultiplePagesParallel } from "./newPerformSearch";

// User-facing search actions
export { getTopSearchResult, deepSearch } from "./searchActions";

// Batch search operations
export { batchSearchTopResults, type BatchSearchOptions } from "./batchSearch";

// Re-export types
export type { SearchResult } from "@/types/search";
