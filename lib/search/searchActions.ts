/**
 * Search actions that provide user-facing functionality using the core search engine
 * Provides convenient methods for different search scenarios: quick search and comprehensive search
 * Author: Razi Berg
 */

import { searchMultiplePagesParallel } from "@/services/songTransformationService";
import { SearchResult } from "@/types/search";
import { SEARCH_DEFAULTS, SEARCH_LIMITS } from "@/constants/searchConstants";

// ======================= Input Validation =======================

/**
 * Validates search term input
 */
const validateSearchTerm = (term: string): boolean => {
  return Boolean(term?.trim());
};

/**
 * Validates and clamps search parameters to safe limits
 */
const validateSearchParams = (
  maxPages: number,
  maxThreads: number
): {
  validMaxPages: number;
  validMaxThreads: number;
} => {
  const validMaxPages = Math.max(
    SEARCH_LIMITS.MIN_PAGES,
    Math.min(maxPages, SEARCH_LIMITS.MAX_PAGES_ALLOWED)
  );

  const validMaxThreads = Math.max(
    SEARCH_LIMITS.MIN_THREADS,
    Math.min(maxThreads, SEARCH_LIMITS.MAX_THREADS_ALLOWED)
  );

  return { validMaxPages, validMaxThreads };
};

// ======================= Public Search Actions =======================

/**
 * Quick search - gets the top result for immediate display ("I'm Feeling Lucky" style)
 * Searches only the first page for fastest response time
 * @param term Search term to search for
 * @returns Promise that resolves to the first search result or null if none found
 */
export const quickSearch = async (
  term: string
): Promise<SearchResult | null> => {
  if (!validateSearchTerm(term)) {
    return null;
  }

  const results = await searchMultiplePagesParallel(
    term,
    SEARCH_DEFAULTS.QUICK_SEARCH_PAGES
  );

  return results.length > 0 ? results[0] : null;
};

/**
 * Comprehensive search - searches multiple pages for extensive results
 * Use this when you need a broader set of results to choose from
 * @param term Search term to search for
 * @param maxPages Maximum pages to search (default: 5, max: 10)
 * @param maxThreads Maximum concurrent requests (default: 3, max: 5)
 * @returns Promise that resolves to an array of search results
 */
export const comprehensiveSearch = async (
  term: string,
  maxPages: number = SEARCH_DEFAULTS.MAX_PAGES,
  maxThreads: number = SEARCH_DEFAULTS.MAX_THREADS
): Promise<SearchResult[]> => {
  if (!validateSearchTerm(term)) {
    return [];
  }

  const { validMaxPages, validMaxThreads } = validateSearchParams(
    maxPages,
    maxThreads
  );

  return await searchMultiplePagesParallel(
    term,
    validMaxPages,
    validMaxThreads
  );
};

// ======================= Legacy Aliases =======================

/**
 * @deprecated Use quickSearch instead - more descriptive naming
 */
export const getTopSearchResult = quickSearch;

/**
 * @deprecated Use comprehensiveSearch instead - more descriptive naming
 */
export const deepSearch = comprehensiveSearch;
