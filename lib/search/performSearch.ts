/**
 * Progressive search service for Ultimate Guitar tabs
 * Fetches search results page by page and updates UI progressively
 * Author: Razi Berg
 */

import { SearchResult, TabResult } from "@/types/search";
import { extractJsonFromHtml } from "./extractJsonFromHtml";
import { filterResults } from "./filterUtils";

// ======================= Constants =======================

const MAX_PAGES_TO_FETCH = 5;
const ULTIMATE_GUITAR_BASE_URL = "https://www.ultimate-guitar.com/search.php";

// ======================= Types =======================

interface PerformSearchCallbacks {
  setIsSearching?: (isSearching: boolean) => void;
  setTabResults: (updater: (prevResults: TabResult[]) => TabResult[]) => void;
  setError?: (error: string | null) => void;
  onBlurInput?: () => void;
  onDismissKeyboard?: () => void;
}

interface ParsedSearchResponse {
  results: SearchResult[];
  hasMore: boolean;
  notFound: boolean;
}

// ======================= Utilities =======================

const buildSearchUrl = (term: string, page: number): string => {
  const encodedTerm = encodeURIComponent(term.trim());
  return `${ULTIMATE_GUITAR_BASE_URL}?search_type=title&page=${page}&value=${encodedTerm}`;
};

const parseSearchResponse = (
  htmlContent: string,
  page: number
): ParsedSearchResponse => {
  const extractedJsonString = extractJsonFromHtml(htmlContent);

  if (!extractedJsonString) {
    console.warn(`No JSON data found in response for page ${page}`);
    return { results: [], hasMore: false, notFound: true };
  }

  try {
    const parsedJson = JSON.parse(extractedJsonString);
    const rawResults =
      parsedJson?.store?.page?.data?.results ||
      parsedJson?.results ||
      parsedJson;

    const notFound = parsedJson?.store?.page?.data?.not_found === true;
    const hasResults = Array.isArray(rawResults) && rawResults.length > 0;

    if (notFound || !hasResults) {
      console.log(`Page ${page} reported not_found or no results`);
      return { results: [], hasMore: false, notFound: true };
    }

    if (!Array.isArray(rawResults)) {
      console.warn(`Results from page ${page} is not an array:`, rawResults);
      return { results: [], hasMore: false, notFound: true };
    }

    return {
      results: rawResults as SearchResult[],
      hasMore: true,
      notFound: false,
    };
  } catch (parseError) {
    console.error(`Error parsing JSON for page ${page}:`, parseError);
    return { results: [], hasMore: false, notFound: true };
  }
};

const sortByVotes = (results: TabResult[]): TabResult[] => {
  return [...results].sort((a, b) => (b.votes || 0) - (a.votes || 0));
};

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
