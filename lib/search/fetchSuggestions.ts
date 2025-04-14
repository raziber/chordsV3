import { Suggestion } from "@/types/search";
import { filterSuggestions, filterPreviousSuggestions } from "./filterUtils";

/**
 * Fetches search suggestions from the Ultimate Guitar API
 * @param term Search term to get suggestions for
 * @param lastRequestedTerm Last searched term to prevent duplicate requests
 * @param lastValidSuggestions Previously cached suggestions for fallback
 * @param callbacks Object containing callback functions for state updates
 * @returns Promise that resolves when the fetch operation completes
 */
export const fetchSuggestions = async (
  term: string,
  lastRequestedTerm: string,
  lastValidSuggestions: Suggestion[],
  callbacks: {
    setSuggestions: (suggestions: Suggestion[]) => void;
    setLastValidSuggestions?: (suggestions: Suggestion[]) => void;
    setIsLoading?: (isLoading: boolean) => void;
    setError?: (error: string | null) => void;
    setLastRequestedTerm?: (term: string) => void;
  }
): Promise<void> => {
  const {
    setSuggestions,
    setLastValidSuggestions,
    setIsLoading,
    setError,
    setLastRequestedTerm,
  } = callbacks;

  // Skip empty searches
  if (!term.trim()) {
    setSuggestions([]);
    return;
  }

  // Prevent duplicate requests
  if (term === lastRequestedTerm) {
    console.log(`Skipping duplicate request for: "${term}"`);
    return;
  }

  if (setLastRequestedTerm) {
    setLastRequestedTerm(term);
  }

  if (setIsLoading) {
    setIsLoading(true);
  }

  if (setError) {
    setError(null);
  }

  try {
    // Prepare search term for API
    const firstLetter = term.charAt(0).toLowerCase();
    const apiSearchTerm = term.toLowerCase().trim().replace(/\s+/g, "_");
    const encodedSearchTerm = encodeURIComponent(apiSearchTerm);
    const url = `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`;

    console.log("Fetching suggestions from:", url);
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();

    if (data?.suggestions?.length) {
      // Format API response
      let formattedSuggestions = data.suggestions.map(
        (suggestion: string, index: number) => ({
          id: `suggestion-${index}`,
          text: suggestion,
        })
      );

      // Additional filtering for multi-word searches
      if (term.includes(" ")) {
        const fullLowercaseTerm = term.toLowerCase().trim();
        formattedSuggestions = formattedSuggestions.filter(
          (suggestion: Suggestion) =>
            suggestion.text.toLowerCase().includes(fullLowercaseTerm)
        );
      }

      setSuggestions(filterSuggestions(formattedSuggestions, term));

      // Cache valid results
      if (formattedSuggestions.length > 0 && setLastValidSuggestions) {
        setLastValidSuggestions(formattedSuggestions);
      } else {
        filterPreviousSuggestions(lastValidSuggestions, term);
      }
    } else {
      const filtered = filterPreviousSuggestions(lastValidSuggestions, term);
      setSuggestions(filtered);
    }
  } catch (err) {
    // Handle errors, treating 403 as expected
    const errorMessage = err instanceof Error ? err.message : String(err);
    const statusCode = errorMessage.match(/status (\d+)/)?.[1];

    if (statusCode === "403") {
      console.info(
        "Search limit reached (403) - using filtered suggestions for:",
        term
      );
    } else {
      console.error("Error fetching suggestions:", err);
    }

    // Fall back to cached results
    if (lastValidSuggestions.length > 0) {
      const filtered = filterPreviousSuggestions(lastValidSuggestions, term);
      setSuggestions(filtered);
    }
  } finally {
    if (setIsLoading) {
      setIsLoading(false);
    }
  }
};
