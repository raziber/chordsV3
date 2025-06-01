import { SearchResult, TabResult } from "@/types/search";
import { extractJsonFromHtml } from "./extractJsonFromHtml";
import { filterResults } from "./filterUtils"; // Assuming filterResults returns TabResult[] or SearchResult[] compatible with TabResult

const MAX_PAGES_TO_FETCH = 5; // Max number of pages to fetch in the background

interface PerformSearchCallbacks {
  setIsSearching?: (isSearching: boolean) => void;
  // setSearchResults?: (results: string | null) => void; // Raw HTML of the first page (optional)
  // setParsedResults?: (parsed: string | null) => void; // Parsed JSON of the first page (optional)
  setTabResults: (updater: (prevResults: TabResult[]) => TabResult[]) => void; // Updater function for progressive updates
  setError?: (error: string | null) => void;
  onBlurInput?: () => void;
  onDismissKeyboard?: () => void;
}

// Helper to ensure song_id is consistently a number for map keys, if needed.
// filterResults uses .toString(), so this might primarily be for TabResult consistency.
function parseSongId(songId: any): number | null {
  if (typeof songId === "number") return songId;
  if (typeof songId === "string") {
    const parsed = parseInt(songId, 10);
    if (!isNaN(parsed)) return parsed;
  }
  return null;
}

const fetchPage = async (
  term: string,
  page: number
): Promise<SearchResult[] | null> => {
  const encodedSearchTerm = encodeURIComponent(term.trim());
  const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&page=${page}&value=${encodedSearchTerm}`;
  console.log(`Fetching page ${page}: ${searchUrl}`);

  try {
    const response = await fetch(searchUrl);
    if (!response.ok) {
      console.error(
        `Search request for page ${page} failed with status ${response.status}`
      );
      return null;
    }

    const htmlContent = await response.text();
    const extractedJsonString = extractJsonFromHtml(htmlContent);

    if (extractedJsonString) {
      try {
        const parsedJson = JSON.parse(extractedJsonString);
        // Assuming the raw results are in a structure that filterResults can handle,
        // e.g., parsedJson itself is an array or parsedJson.results etc.
        // Adjust if the structure is nested like parsedJson?.store?.page?.data?.results
        const rawResults =
          parsedJson?.store?.page?.data?.results ||
          parsedJson?.results ||
          parsedJson;

        if (
          parsedJson?.store?.page?.data?.not_found === true ||
          (Array.isArray(rawResults) && rawResults.length === 0)
        ) {
          console.log(`Page ${page} reported not_found or no results.`);
          return []; // No results for this page
        }
        if (Array.isArray(rawResults)) {
          return rawResults as SearchResult[];
        }
        console.warn(`Results from page ${page} is not an array:`, rawResults);
        return null;
      } catch (parseError) {
        console.error(`Error parsing JSON for page ${page}:`, parseError);
        return null;
      }
    } else {
      console.warn(`No JSON data found in the response for page ${page}`);
      return null;
    }
  } catch (fetchError) {
    console.error(`Network error fetching page ${page}:`, fetchError);
    return null;
  }
};

const processAndMergeResults = (
  newRawResultsFromPage: SearchResult[],
  currentProcessedResults: TabResult[],
  isInitialLoad: boolean
): TabResult[] => {
  // Step 1: Apply the existing filterResults to the new raw data from the current page.
  // This handles pro/official filtering and selects the best version per song_id FOR THIS PAGE.
  const newPageFilteredResults = filterResults(
    newRawResultsFromPage
  ) as TabResult[]; // Assuming SearchResult is compatible with TabResult

  if (isInitialLoad) {
    // For the first page, the filtered results are the initial set.
    // filterResults already sorts by votes, but we can re-sort if necessary.
    return [...newPageFilteredResults].sort(
      (a, b) => (b.votes || 0) - (a.votes || 0)
    );
  }

  // Step 2: Merge newPageFilteredResults with currentProcessedResults for subsequent pages.
  const resultMap = new Map<string | number, TabResult>();

  // Add current results to the map (these are already filtered and unique per song_id)
  currentProcessedResults.forEach((item) => {
    if (item.song_id !== undefined) {
      resultMap.set(item.song_id, item);
    }
  });

  // Add/update with new results from the current page
  newPageFilteredResults.forEach((newItem) => {
    if (newItem.song_id === undefined) return;

    const existingItem = resultMap.get(newItem.song_id);
    if (!existingItem || (newItem.votes || 0) > (existingItem.votes || 0)) {
      resultMap.set(newItem.song_id, newItem);
    }
  });

  return Array.from(resultMap.values()).sort(
    (a, b) => (b.votes || 0) - (a.votes || 0)
  );
};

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

  onDismissKeyboard?.();
  onBlurInput?.();
  setIsSearching?.(true);
  setError?.(null);
  // Initialize with empty array, callback will update
  setTabResults(() => []);

  try {
    const initialRawResults = await fetchPage(term, 1);

    if (initialRawResults === null) {
      // fetchPage returning null means a fetch or parse error for the page
      throw new Error("Failed to fetch initial search results.");
    }

    // Process and set initial results
    setTabResults(
      (_prevResults) => processAndMergeResults(initialRawResults, [], true) // Pass empty array for currentResults on initial load
    );

    // If first page had no results (after UG's own not_found or empty array signal), stop.
    // initialRawResults here is the direct output from fetchPage, before filterResults.
    // We need to check if filterResults yields anything to decide to continue.
    // Let's refine this: check length *after* processAndMergeResults for the first page.
    // This check will be implicitly handled by the loop condition if the first page yields 0 *processed* results.

    let processedResultsForPageCount = initialRawResults.length; // A proxy for now, will be refined by checking actual processed results
    if (filterResults(initialRawResults).length === 0) {
      console.log(
        "No results found on the first page after filtering. Stopping further fetches."
      );
      setIsSearching?.(false);
      return;
    }

    // Fetch subsequent pages if the first page had results
    for (let page = 2; page <= MAX_PAGES_TO_FETCH; page++) {
      try {
        const additionalRawResults = await fetchPage(term, page);

        if (additionalRawResults === null) {
          // Error fetching this specific page, stop further pagination for this search
          console.warn(`Could not fetch page ${page}. Stopping pagination.`);
          break;
        }

        if (additionalRawResults.length === 0) {
          // This page is empty (e.g., UG's not_found or API returned empty array)
          console.log(
            `No more results found on page ${page} (raw). Stopping pagination.`
          );
          break;
        }

        // Process and merge results for the additional page
        // Important: filterResults is called *inside* processAndMergeResults
        setTabResults((prevResults) =>
          processAndMergeResults(additionalRawResults, prevResults, false)
        );

        // If after processing, this page added no *new* unique items,
        // or if filterResults on additionalRawResults is empty, we might stop.
        // For simplicity, we rely on MAX_PAGES_TO_FETCH or an empty raw page from API.
        if (filterResults(additionalRawResults).length === 0) {
          console.log(
            `Page ${page} yielded no results after filtering. Stopping pagination.`
          );
          break;
        }
      } catch (pageError) {
        // Catch errors related to fetching/processing a single subsequent page
        console.error(`Error processing page ${page}:`, pageError);
        // Optionally set an error state or decide to break the loop
        break; // Stop pagination on error for a subsequent page
      }
    }
  } catch (err) {
    console.error("Error during search operation:", err);
    setError?.(
      `Search failed: ${err instanceof Error ? err.message : String(err)}`
    );
    setTabResults(() => []); // Reset to empty on major error
  } finally {
    setIsSearching?.(false);
  }
};
