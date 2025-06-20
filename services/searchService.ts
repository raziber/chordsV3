/**
 * Progressive search service for Ultimate Guitar tabs
 * Fetches search results page by page and updates UI progressively
 * Author: Razi Berg
 */

import { SearchResult, TabResult } from "@/types/search";
import { filterResults } from "@/lib/search/filterUtils";
import {
  buildSearchUrl,
  parseSearchResponse,
  sortByVotes,
} from "@/utils/searchUtils";

// ======================= Constants =======================

const MAX_PAGES_TO_FETCH = 5;

// ======================= Types =======================

interface PerformSearchCallbacks {
  setIsSearching?: (isSearching: boolean) => void;
  setTabResults: (updater: (prevResults: TabResult[]) => TabResult[]) => void;
  setError?: (error: string | null) => void;
  onBlurInput?: () => void;
  onDismissKeyboard?: () => void;
}

// ======================= Core Functions =======================

/**
 * Fetches and parses a single page of search results
 */
const fetchPage = async (
  term: string,
  page: number
): Promise<SearchResult[] | null> => {
  const searchUrl = buildSearchUrl(term, page);

  try {
    const response = await fetch(searchUrl);

    if (!response.ok) {
      // 404 on pagination pages is normal - it means no more results
      if (response.status === 404 && page > 1) {
        console.log(`No more pages available (page ${page} returned 404)`);
        return [];
      }
      
      console.error(
        `Search request for page ${page} failed with status ${response.status}`
      );
      return null;
    }

    const htmlContent = await response.text();
    const { results, notFound } = parseSearchResponse(htmlContent, page);

    return notFound ? [] : results;
  } catch (fetchError) {
    console.error(`Network error fetching page ${page}:`, fetchError);
    return null;
  }
};

/**
 * Merges new search results with existing ones, handling deduplication by song_id
 */
const mergeResults = (
  newResults: SearchResult[],
  currentResults: TabResult[]
): TabResult[] => {
  const filteredNewResults = filterResults(newResults) as TabResult[];
  const resultMap = new Map<string | number, TabResult>();

  // Add existing results to map
  currentResults.forEach((item) => {
    if (item.song_id !== undefined) {
      resultMap.set(item.song_id, item);
    }
  });

  // Add/update with new results (keep highest voted version)
  filteredNewResults.forEach((newItem) => {
    if (newItem.song_id === undefined) return;

    const existingItem = resultMap.get(newItem.song_id);
    if (!existingItem || (newItem.votes || 0) > (existingItem.votes || 0)) {
      resultMap.set(newItem.song_id, newItem);
    }
  });

  return sortByVotes(Array.from(resultMap.values()));
};

/**
 * Processes initial page results
 */
const processInitialResults = (rawResults: SearchResult[]): TabResult[] => {
  const filteredResults = filterResults(rawResults) as TabResult[];
  return sortByVotes(filteredResults);
};

/**
 * Handles background pagination for additional search results
 */
const fetchAdditionalPages = async (
  term: string,
  callbacks: PerformSearchCallbacks,
  startPage: number = 2
): Promise<void> => {
  const { setTabResults } = callbacks;

  for (let page = startPage; page <= MAX_PAGES_TO_FETCH; page++) {
    try {
      const additionalRawResults = await fetchPage(term, page);

      if (additionalRawResults === null) {
        console.warn(`Could not fetch page ${page}. Stopping pagination.`);
        break;
      }

      if (additionalRawResults.length === 0) {
        console.log(
          `No more results found on page ${page}. Stopping pagination.`
        );
        break;
      }

      // Merge and update results
      setTabResults((prevResults) =>
        mergeResults(additionalRawResults, prevResults)
      );

      // Check if filtering yielded any results
      if (filterResults(additionalRawResults).length === 0) {
        console.log(
          `Page ${page} yielded no results after filtering. Stopping pagination.`
        );
        break;
      }
    } catch (pageError) {
      console.error(`Error processing page ${page}:`, pageError);
      break;
    }
  }
};

// ======================= Main Export =======================

/**
 * Performs progressive search for guitar tabs from Ultimate Guitar
 * Fetches first page immediately, then continues with background pagination
 */
export const performSearch = async (
  term: string,
  callbacks: PerformSearchCallbacks
): Promise<void> => {
  const {
    setIsSearching,
    setTabResults,
    setError,
    onBlurInput,
    onDismissKeyboard,
  } = callbacks;

  if (!term.trim()) return;

  // Prepare UI for search
  onDismissKeyboard?.();
  onBlurInput?.();
  setIsSearching?.(true);
  setError?.(null);
  setTabResults(() => []);

  try {
    // Fetch initial page
    const initialRawResults = await fetchPage(term, 1);

    if (initialRawResults === null) {
      throw new Error("Failed to fetch initial search results.");
    }

    // Process and display initial results
    const initialProcessedResults = processInitialResults(initialRawResults);
    setTabResults(() => initialProcessedResults);

    if (initialProcessedResults.length === 0) {
      console.log(
        "No results found on first page after filtering. Stopping further fetches."
      );
      setIsSearching?.(false);
      return;
    }

    // Stop main loading indicator after first page
    setIsSearching?.(false);

    // Continue with background pagination
    await fetchAdditionalPages(term, callbacks);
  } catch (err) {
    console.error("Error during search operation:", err);
    setError?.(
      `Search failed: ${err instanceof Error ? err.message : String(err)}`
    );
    setTabResults(() => []);
    setIsSearching?.(false);
  }
};
