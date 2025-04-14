import { SearchResult, TabResult } from "@/types/search";
import { extractJsonFromHtml } from "./extractJsonFromHtml";
import { filterResults } from "./filterUtils";

/**
 * Performs a search for tabs on Ultimate Guitar based on a search term
 * @param term Search term to look for
 * @param callbacks Object containing callback functions for state updates
 * @returns Promise that resolves when the search operation completes
 */
export const performSearch = async (
  term: string,
  callbacks: {
    setIsSearching?: (isSearching: boolean) => void;
    setSearchResults?: (results: string | null) => void;
    setParsedResults?: (parsed: string | null) => void;
    setTabResults: (results: TabResult[]) => void;
    setError?: (error: string | null) => void;
    onBlurInput?: () => void;
    onDismissKeyboard?: () => void;
  }
): Promise<void> => {
  const {
    setIsSearching,
    setSearchResults,
    setParsedResults,
    setTabResults,
    setError,
    onBlurInput,
    onDismissKeyboard,
  } = callbacks;

  if (!term.trim()) return;

  // Dismiss keyboard and remove focus from search input
  if (onDismissKeyboard) {
    onDismissKeyboard();
  }

  if (onBlurInput) {
    onBlurInput();
  }

  if (setIsSearching) {
    setIsSearching(true);
  }

  if (setSearchResults) {
    setSearchResults(null);
  }

  if (setParsedResults) {
    setParsedResults(null);
  }

  try {
    // URL encode the search term
    const encodedSearchTerm = encodeURIComponent(term.trim());
    const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodedSearchTerm}`;

    console.log("Performing actual search:", searchUrl);

    const response = await fetch(searchUrl);

    if (!response.ok) {
      throw new Error(`Search request failed with status ${response.status}`);
    }

    // Get the HTML content
    const htmlContent = await response.text();
    if (setSearchResults) {
      setSearchResults(htmlContent);
    }

    // Extract JSON data from HTML
    const extractedJson = extractJsonFromHtml(htmlContent);
    if (setParsedResults) {
      setParsedResults(extractedJson);
    }

    if (extractedJson) {
      try {
        // Try to parse the JSON into an object for the FlatList
        const parsedResults = JSON.parse(extractedJson);

        // Use our centralized filter function to process results
        const uniqueResults = filterResults(parsedResults);

        // Sort results by votes (highest first)
        const sortedResults = [...uniqueResults].sort((a, b) => {
          const votesA = a.votes || 0;
          const votesB = b.votes || 0;
          return votesB - votesA;
        });

        setTabResults(sortedResults);
        console.log(
          `Successfully processed ${sortedResults.length} unique search results (filtered from ${parsedResults.length} total)`
        );
      } catch (parseError) {
        console.error("Error parsing extracted JSON:", parseError);
        setTabResults([]);
      }
    } else {
      console.warn("No search results JSON data found in the response");
      setTabResults([]);
    }
  } catch (err) {
    console.error("Error fetching search results:", err);
    if (setError) {
      setError(
        `Failed to fetch search results: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    }
    setTabResults([]);
  } finally {
    if (setIsSearching) {
      setIsSearching(false);
    }
  }
};
