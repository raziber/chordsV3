import { extractJsonFromHtml } from "./extractJsonFromHtml";
import { SearchResult } from "@/types/search";

/**
 * Callbacks for performing a search
 */
interface PerformSearchCallbacks {
  setIsSearching?: (isSearching: boolean) => void;
  setError?: (error: string | null) => void;
  onBlurInput?: () => void;
  onDismissKeyboard?: () => void;
}

/**
 * Fetches a specific search term from Ultimate Guitar
 * @param term Search term to query
 * @param page Page number to fetch
 * @returns Promise that resolves to the raw HTML of the search results page or null if an error occurs
 */
const fetchSearchSinglePageHtml = async (
  term: string,
  page: number
): Promise<string | null> => {
  const encodedSearchTerm = encodeURIComponent(term.trim());
  const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&page=${page}&value=${encodedSearchTerm}`;
  try {
    const response = await fetch(searchUrl);
    if (!response.ok) {
      // 404 on pagination pages is normal - it means no more results
      if (response.status === 404 && page > 1) {
        console.log(`No more pages available (page ${page} returned 404)`);
        return null;
      }

      console.error(
        `Search request for page ${page} failed with status ${response.status}`
      );
      return null;
    }
    const htmlContent = await response.text();
    return htmlContent;
  } catch (fetchError) {
    console.error(`Network error fetching page ${page}:`, fetchError);
    return null;
  }
};

/**
 * Extracts JSON data from the HTML content of a search results page
 * @param htmlContent The raw HTML content of the search results page
 * @returns Parsed JSON including only the store.page.data.results or null if extraction fails
 */
const extractResultsFromHtml = (htmlContent: string): SearchResult[] | null => {
  const extractedJsonString = extractJsonFromHtml(htmlContent);
  if (!extractedJsonString) {
    console.warn("No JSON data found in the response HTML");
    return null;
  }

  try {
    const parsedJson = JSON.parse(extractedJsonString);
    // Assuming the raw results are in a structure that filterResults can handle,
    // e.g., parsedJson.results or parsedJson.store.page.data.results
    const rawResults =
      parsedJson?.store?.page?.data?.results ||
      parsedJson?.results ||
      parsedJson;

    if (Array.isArray(rawResults)) {
      return rawResults as SearchResult[];
    } else {
      console.warn("Parsed results is not an array:", rawResults);
      return null;
    }
  } catch (parseError) {
    console.error("Error parsing JSON from HTML:", parseError);
    return null;
  }
};

/**
 * Filters search results to remove pro/official tabs and unwanted types
 * @param data Array of SearchResult objects to filter
 * @return Filtered array of SearchResult objects
 */
const filterResults = (data: SearchResult[]): SearchResult[] => {
  return data.filter(
    (item) =>
      !item.marketing_type &&
      !["Pro", "Power", "Drum Tabs", "Video"].includes(item.type || "")
  );
};

/**
 * Filters search results by unique song IDs, keeping the one with the most votes
 * @param data Array of SearchResult objects to process
 * @return Array of SearchResult objects with unique song IDs, keeping the one with the most votes
 */
const uniqueSongIdsByMostVotes = (data: SearchResult[]): SearchResult[] => {
  // Use a Map to track unique song IDs and their highest voted results
  const uniqueSongs = new Map<string | number, SearchResult>();

  for (const item of data) {
    // Ensure song_id exists
    const song_id = item.song_id;
    if (!song_id) continue;

    // If the song_id is not in the map or the current item has more votes, update it
    const existingItem = uniqueSongs.get(song_id);
    // If no existing item or current item has more votes, set it as the unique one
    if (!existingItem || (item.votes || 0) > (existingItem.votes || 0)) {
      // Store the item with the song_id as the key
      uniqueSongs.set(song_id, item);
    }
  }

  return Array.from(uniqueSongs.values());
};

/**
 * Performs a search on Ultimate Guitar and returns filtered results without deduplication
 * @param term Search term to search for
 * @param page Page number to fetch
 *
 * @return Promise that resolves to an array of SearchResult objects or null if an error occurs
 */
const searchSinglePageNoDedupe = async (
  term: string,
  page: number
): Promise<SearchResult[] | null> => {
  const html_content = await fetchSearchSinglePageHtml(term, page);
  if (!html_content) {
    return null;
  }
  const results = extractResultsFromHtml(html_content);
  if (!results) {
    return null;
  }
  const filtered = filterResults(results);
  if (!filtered) {
    return null;
  }

  return filtered;
};

/**
 * Performs a search on Ultimate Guitar and returns unique results across multiple pages in parallel
 * @param term Search term to search for
 * @param maxPages Maximum number of pages to fetch
 * @param maxThreads Maximum number of concurrent requests (defaults to 3)
 *
 * @return Promise that resolves to an array of unique SearchResult objects
 */
export const searchMultiplePagesParallel = async (
  term: string,
  maxPages: number,
  maxThreads: number = 3
): Promise<SearchResult[]> => {
  if (!term?.trim() || maxPages <= 0) {
    return [];
  }

  const allResults: SearchResult[] = [];

  // Process pages in batches to respect maxThreads
  for (let i = 0; i < maxPages; i += maxThreads) {
    const batchPromises: Promise<SearchResult[] | null>[] = [];
    // Create batch of promises for current batch
    for (let page = i + 1; page <= Math.min(i + maxThreads, maxPages); page++) {
      batchPromises.push(searchSinglePageNoDedupe(term, page));
    }

    // Wait for current batch to complete
    const batchResults = await Promise.all(batchPromises);

    // Filter out null results and combine valid results
    const validResults = batchResults
      .filter((r): r is SearchResult[] => r !== null)
      .flat();

    allResults.push(...validResults);
  }

  // Return unique results (deduplicate across all pages)
  return uniqueSongIdsByMostVotes(allResults);
};
