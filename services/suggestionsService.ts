// Service for fetching and managing search suggestions from Ultimate Guitar API
// Author: Razi Berg

import { Suggestion } from "@/types/search";
import {
  filterSuggestions,
  filterPreviousSuggestions,
} from "@/lib/search/filterUtils";

interface SuggestionsCallbacks {
  setSuggestions: (suggestions: Suggestion[]) => void;
  setLastValidSuggestions?: (suggestions: Suggestion[]) => void;
  setIsLoading?: (isLoading: boolean) => void;
  setError?: (error: string | null) => void;
  setLastRequestedTerm?: (term: string) => void;
}

/**
 * Gets search suggestions from the Ultimate Guitar API
 * @param term Search term to get suggestions for
 * @param lastRequestedTerm Last searched term to prevent duplicate requests
 * @param lastValidSuggestions Previously cached suggestions for fallback
 * @param callbacks Object containing callback functions for state updates
 * @returns Promise that resolves when the fetch operation completes
 */
export const getSearchSuggestions = async (
  term: string,
  lastRequestedTerm: string,
  lastValidSuggestions: Suggestion[],
  callbacks: SuggestionsCallbacks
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
    console.log(`⏭️ Skipping duplicate request for: "${term}"`);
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
    console.log(`🔍 Fetching suggestions for: "${term}"`);
    const suggestions = await getSuggestionsFromAPI(term);

    if (suggestions.length > 0) {
      // Additional filtering for multi-word searches
      let filteredSuggestions = suggestions;
      if (term.includes(" ")) {
        const fullLowercaseTerm = term.toLowerCase().trim();
        filteredSuggestions = suggestions.filter((suggestion) =>
          suggestion.text.toLowerCase().includes(fullLowercaseTerm)
        );
      }

      const finalSuggestions = filterSuggestions(filteredSuggestions, term);
      setSuggestions(finalSuggestions);

      // Cache valid results
      if (filteredSuggestions.length > 0 && setLastValidSuggestions) {
        setLastValidSuggestions(filteredSuggestions);
      }
    } else {
      // Fall back to cached results
      const filtered = filterPreviousSuggestions(lastValidSuggestions, term);
      setSuggestions(filtered);
    }
  } catch (error) {
    handleSuggestionsError(error, term, lastValidSuggestions, setSuggestions);
  } finally {
    if (setIsLoading) {
      setIsLoading(false);
    }
  }
};

/**
 * Fetches suggestions from Ultimate Guitar API
 * @param term Search term
 * @returns Array of formatted suggestions
 */
const getSuggestionsFromAPI = async (term: string): Promise<Suggestion[]> => {
  const firstLetter = term.charAt(0).toLowerCase();
  const apiSearchTerm = term.toLowerCase().trim().replace(/\s+/g, "_");
  const encodedSearchTerm = encodeURIComponent(apiSearchTerm);
  const url = `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`;

  console.log("📡 API URL:", url);
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();

  if (data?.suggestions?.length) {
    return data.suggestions.map((suggestion: string, index: number) => ({
      id: `suggestion-${index}`,
      text: suggestion,
    }));
  }

  return [];
};

/**
 * Handles errors from suggestions API
 * @param error The error that occurred
 * @param term The search term that caused the error
 * @param lastValidSuggestions Cached suggestions to fall back to
 * @param setSuggestions Callback to update suggestions state
 */
const handleSuggestionsError = (
  error: unknown,
  term: string,
  lastValidSuggestions: Suggestion[],
  setSuggestions: (suggestions: Suggestion[]) => void
): void => {
  const errorMessage = error instanceof Error ? error.message : String(error);
  const statusCode = errorMessage.match(/status (\d+)/)?.[1];

  if (statusCode === "403") {
    console.info(
      "⚠️ Search limit reached (403) - using filtered suggestions for:",
      term
    );
  } else {
    console.error("❌ Error fetching suggestions:", error);
  }

  // Fall back to cached results
  if (lastValidSuggestions.length > 0) {
    const filtered = filterPreviousSuggestions(lastValidSuggestions, term);
    setSuggestions(filtered);
  } else {
    setSuggestions([]);
  }
};

export default {
  getSearchSuggestions,
};
