// Core search engine
export { searchMultiplePagesParallel } from "@/services/songTransformationService";

// User-facing search actions
export {
  getTopSearchResult,
  comprehensiveSearch,
} from "@/services/basicSearchService";

// Batch search operations
export { batchSearchTopResults, type BatchSearchOptions } from "./batchSearch";

// Re-export types
export type { SearchResult } from "@/types/search";
