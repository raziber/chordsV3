/**
 * Progressive search service for Ultimate Guitar tabs
 * Uses basicSearchService for comprehensive search with UI updates
 * Author: Razi Berg
 */

import { SearchResult, TabResult } from "@/types/search";
import { filterResults } from "@/lib/search/filterUtils";
import { sortByVotes } from "@/utils/searchUtils";
import { comprehensiveSearch } from "@/services/basicSearchService";

// ======================= Constants =======================

const MAX_PAGES_TO_FETCH = 5;
const MAX_THREADS = 3;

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
 * Processes and deduplicates search results by song_id
 */
const processResults = (rawResults: SearchResult[]): TabResult[] => {
  const filteredResults = filterResults(rawResults) as TabResult[];
  const resultMap = new Map<string | number, TabResult>();

  // Deduplicate by song_id, keeping highest voted version
  filteredResults.forEach((item) => {
    if (item.song_id === undefined) return;

    const existingItem = resultMap.get(item.song_id);
    if (!existingItem || (item.votes || 0) > (existingItem.votes || 0)) {
      resultMap.set(item.song_id, item);
    }
  });

  return sortByVotes(Array.from(resultMap.values()));
};

// ======================= Main Export =======================

/**
 * Performs comprehensive search for guitar tabs from Ultimate Guitar
 * Uses basicSearchService for parallel page fetching with progressive UI updates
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
    // Use comprehensive search from basicSearchService
    const rawResults = await comprehensiveSearch(
      term,
      MAX_PAGES_TO_FETCH,
      MAX_THREADS
    );

    if (rawResults.length === 0) {
      console.log("No results found from comprehensive search.");
      setTabResults(() => []);
      setIsSearching?.(false);
      return;
    }

    // Process and display results
    const processedResults = processResults(rawResults);
    setTabResults(() => processedResults);

    console.log(
      `Search completed. Found ${processedResults.length} unique results.`
    );
    setIsSearching?.(false);
  } catch (err) {
    console.error("Error during search operation:", err);
    setError?.(
      `Search failed: ${err instanceof Error ? err.message : String(err)}`
    );
    setTabResults(() => []);
    setIsSearching?.(false);
  }
};
