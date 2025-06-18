import { searchMultiplePagesParallel } from "./newPerformSearch";
import { SearchResult } from "@/types/search";

/**
 * Search actions that provide user-facing functionality using the core search engine
 */

/**
 * Performs a "I'm Feeling Lucky" search - gets the top result for a given term
 * @param term Search term to search for
 * @returns Promise that resolves to the first search result or null if none found
 */
export const getTopSearchResult = async (
  term: string
): Promise<SearchResult | null> => {
  if (!term?.trim()) {
    return null;
  }

  const results = await searchMultiplePagesParallel(term, 1); // Only search first page
  return results.length > 0 ? results[0] : null;
};

/**
 * Deep search - searches multiple pages for comprehensive results
 * @param term Search term to search for
 * @param maxPages Maximum pages to search (default: 5)
 * @param maxThreads Maximum concurrent requests (default: 3)
 * @returns Promise that resolves to an array of search results
 */
export const deepSearch = async (
  term: string,
  maxPages: number = 5,
  maxThreads: number = 3
): Promise<SearchResult[]> => {
  if (!term?.trim()) {
    return [];
  }

  return await searchMultiplePagesParallel(term, maxPages, maxThreads);
};
