import { searchMultiplePagesParallel } from "@/services/songTransformationService";
import { getTopSearchResult } from "@/services/basicSearchService";
import { SearchResult } from "@/types/search";

/**
 * Batch search operations for processing multiple search terms
 */

/**
 * Options for batch search operations
 */
export interface BatchSearchOptions {
  maxPages?: number;
  maxThreads?: number;
  maxConcurrentSearches?: number;
  stopOnFirstError?: boolean;
}

/**
 * Validates input terms array
 * @param terms Array of terms to validate
 * @returns True if terms array is valid and not empty
 */
const validateTerms = (terms: string[]): boolean => {
  return terms && terms.length > 0;
};

/**
 * Splits an array into smaller batches
 * @param items Array to split into batches
 * @param batchSize Size of each batch
 * @returns Generator that yields batches
 */
function* createBatches<T>(items: T[], batchSize: number): Generator<T[]> {
  for (let i = 0; i < items.length; i += batchSize) {
    yield items.slice(i, i + batchSize);
  }
}

/**
 * Searches a single term and handles errors gracefully
 * @param term Search term to process
 * @param stopOnFirstError Whether to throw on error or return null
 * @returns Promise that resolves to SearchResult or null
 */
const searchSingleTerm = async (
  term: string,
  stopOnFirstError: boolean
): Promise<SearchResult | null> => {
  try {
    return await getTopSearchResult(term);
  } catch (error) {
    if (stopOnFirstError) {
      throw error;
    }
    return null;
  }
};

/**
 * Processes a batch of terms in parallel
 * @param batch Array of terms to process
 * @param stopOnFirstError Whether to stop on first error
 * @returns Promise that resolves to array of SearchResult or null
 */
const processBatch = async (
  batch: string[],
  stopOnFirstError: boolean
): Promise<(SearchResult | null)[]> => {
  const batchPromises = batch.map((term) =>
    searchSingleTerm(term, stopOnFirstError)
  );
  return await Promise.all(batchPromises);
};

/**
 * Filters out null results from batch processing
 * @param batchResults Array that may contain null values
 * @returns Array with only valid SearchResult objects
 */
const filterValidResults = (
  batchResults: (SearchResult | null)[]
): SearchResult[] => {
  return batchResults.filter(
    (result): result is SearchResult => result !== null
  );
};

/**
 * Searches multiple terms and retrieves only the top result for each term
 * @param terms Array of search terms to process
 * @param options Configuration options for the batch search
 * @returns Promise that resolves to an array of SearchResult objects (one per term)
 */
export const batchSearchTopResults = async (
  terms: string[],
  options: BatchSearchOptions = {}
): Promise<SearchResult[]> => {
  const { maxConcurrentSearches = 3, stopOnFirstError = false } = options;

  if (!validateTerms(terms)) {
    return [];
  }

  const results: SearchResult[] = [];

  for (const batch of createBatches(terms, maxConcurrentSearches)) {
    try {
      const batchResults = await processBatch(batch, stopOnFirstError);
      const validResults = filterValidResults(batchResults);
      results.push(...validResults);
    } catch (error) {
      if (stopOnFirstError) {
        throw error;
      }
      console.error("Unexpected batch error:", error);
    }
  }

  return results;
};
