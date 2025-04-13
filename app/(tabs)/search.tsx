import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useThemeColor } from "@/hooks/useThemeColor";

// Types
interface Suggestion {
  id: string;
  text: string;
}

// Search result item component
const SuggestionItem = ({
  item,
  onSelect,
}: {
  item: Suggestion;
  onSelect: (item: Suggestion) => void;
}) => {
  const handlePress = () => {
    // Prevent immediate keyboard dismissal on suggestion tap
    // by using a small delay before calling the selection handler
    setTimeout(() => {
      onSelect(item);
    }, 10);
  };

  return (
    <TouchableOpacity onPress={handlePress} activeOpacity={0.7}>
      <ThemedView style={styles.resultItem}>
        <ThemedText style={styles.suggestionText}>{item.text}</ThemedText>
      </ThemedView>
    </TouchableOpacity>
  );
};

// Empty or loading states component
const SearchStateDisplay = ({
  isLoading,
  hasSearchText,
  hasSuggestions,
  accentColor,
}: {
  isLoading: boolean;
  hasSearchText: boolean;
  hasSuggestions: boolean;
  accentColor: string;
}) => {
  if (isLoading) {
    return (
      <ThemedView style={styles.centerContent}>
        <ActivityIndicator size="large" color={accentColor} />
      </ThemedView>
    );
  }

  if (hasSuggestions) {
    return null; // FlatList will render suggestions
  }

  return (
    <ThemedView style={styles.centerContent}>
      <ThemedText>
        {hasSearchText ? "No suggestions found" : "Start typing to search"}
      </ThemedText>
    </ThemedView>
  );
};

export default function SearchScreen() {
  // State
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [lastValidSuggestions, setLastValidSuggestions] = useState<
    Suggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRequestedTerm, setLastRequestedTerm] = useState("");
  const [searchResults, setSearchResults] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Reference to the TextInput for keyboard management
  const searchInputRef = useRef<TextInput>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // Filter suggestions from cache when typing
  const filterPreviousSuggestions = useCallback(
    (term: string) => {
      if (!term.trim() || lastValidSuggestions.length === 0) {
        return;
      }

      const lowercaseTerm = term.toLowerCase();
      const filteredSuggestions = lastValidSuggestions.filter((suggestion) =>
        suggestion.text.toLowerCase().includes(lowercaseTerm)
      );

      setSuggestions(filteredSuggestions);
      console.log(
        `Filtered to ${filteredSuggestions.length} suggestions based on "${term}"`
      );
    },
    [lastValidSuggestions]
  );

  // Filter suggestions to avoid showing ones that exactly match the search term
  const filterSuggestions = useCallback(
    (suggestions: Suggestion[], term: string) => {
      // If there's only one suggestion and it exactly matches the search term (case insensitive),
      // return an empty array to hide the suggestions overlay
      if (
        suggestions.length === 1 &&
        suggestions[0].text.toLowerCase() === term.toLowerCase().trim()
      ) {
        return [];
      }
      return suggestions;
    },
    []
  );

  // API request to fetch suggestions
  const fetchSuggestions = useCallback(
    async (term: string) => {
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

      setLastRequestedTerm(term);
      setIsLoading(true);
      setError(null);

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
          if (formattedSuggestions.length > 0) {
            setLastValidSuggestions(formattedSuggestions);
          } else {
            filterPreviousSuggestions(term);
          }
        } else {
          filterPreviousSuggestions(term);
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
          filterPreviousSuggestions(term);
        }
      } finally {
        setIsLoading(false);
      }
    },
    [
      lastRequestedTerm,
      lastValidSuggestions,
      filterPreviousSuggestions,
      filterSuggestions,
    ]
  );

  // Function to perform the actual search and get results
  const performActualSearch = useCallback(async (term: string) => {
    if (!term.trim()) return;

    // Dismiss keyboard and remove focus from search input
    Keyboard.dismiss();
    if (searchInputRef.current) {
      searchInputRef.current.blur();
    }

    setIsSearching(true);
    setSearchResults(null);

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
      setSearchResults(htmlContent);
    } catch (err) {
      console.error("Error fetching search results:", err);
      setError(
        `Failed to fetch search results: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
    } finally {
      setIsSearching(false);
    }
  }, []);

  // Debounced search to limit API calls
  useEffect(() => {
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    const debounceTimeout = setTimeout(() => {
      fetchSuggestions(searchText.trim());
    }, 500);

    return () => clearTimeout(debounceTimeout);
  }, [searchText]);

  // Handle input changes
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);

      if (!text.trim()) {
        setSuggestions([]);
      } else {
        filterPreviousSuggestions(text);
      }
    },
    [filterPreviousSuggestions]
  );

  // Handle explicit search (pressing Enter)
  const performSearch = useCallback(() => {
    if (searchText.trim()) {
      fetchSuggestions(searchText);
    }
  }, [searchText, fetchSuggestions]);

  // Handle suggestion selection
  const handleSuggestionSelect = useCallback(
    (suggestion: Suggestion) => {
      console.log("Selected suggestion:", suggestion.text);

      // Set the selected suggestion as the search text
      setSearchText(suggestion.text);

      // Ensure keyboard remains open on selection
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }

      // Perform the actual search with the selected suggestion
      performActualSearch(suggestion.text);
    },
    [performActualSearch]
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 64 : 0}
      >
        <ThemedView style={styles.container}>
          {/* Search input - always visible */}
          <View style={styles.searchBarContainer}>
            <TextInput
              ref={searchInputRef}
              style={[styles.searchInput, { color: textColor }]}
              placeholder="Search songs, artists..."
              placeholderTextColor={placeholderColor}
              value={searchText}
              onChangeText={handleSearchInputChange}
              onSubmitEditing={() => performActualSearch(searchText)}
              returnKeyType="search"
              autoFocus={true}
              onFocus={() => setIsInputFocused(true)}
              onBlur={() => setIsInputFocused(false)}
            />
          </View>

          {/* Main content area */}
          {isSearching ? (
            <ThemedView style={styles.centerContent}>
              <ActivityIndicator size="large" color={accentColor} />
              <ThemedText style={{ marginTop: 10 }}>Searching...</ThemedText>
            </ThemedView>
          ) : searchResults ? (
            <ScrollView style={styles.resultsContainer}>
              <ThemedText style={styles.resultsTitle}>
                Search Results:
              </ThemedText>
              <ThemedText style={styles.htmlContent} numberOfLines={0}>
                {searchResults}
              </ThemedText>
            </ScrollView>
          ) : (
            <View style={{ flex: 1 }}>
              {suggestions.length > 0 ? (
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <SuggestionItem
                      item={item}
                      onSelect={handleSuggestionSelect}
                    />
                  )}
                  keyboardShouldPersistTaps="always"
                  keyboardDismissMode="none"
                />
              ) : (
                <SearchStateDisplay
                  isLoading={isLoading}
                  hasSearchText={!!searchText}
                  hasSuggestions={suggestions.length > 0}
                  accentColor={accentColor}
                />
              )}
            </View>
          )}

          {/* Suggestions overlay - shown only when the search input is focused */}
          {searchText.trim() !== "" &&
            !isSearching &&
            searchResults &&
            suggestions.length > 0 &&
            isInputFocused && (
              <View style={styles.suggestionsContainer}>
                <FlatList
                  data={suggestions}
                  keyExtractor={(item) => item.id}
                  renderItem={({ item }) => (
                    <SuggestionItem
                      item={item}
                      onSelect={handleSuggestionSelect}
                    />
                  )}
                  keyboardShouldPersistTaps="always"
                  keyboardDismissMode="none"
                />
              </View>
            )}
        </ThemedView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  searchBarContainer: {
    marginBottom: 16,
  },
  searchInput: {
    height: 50,
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  resultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  suggestionText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    textTransform: "capitalize",
  },
  resultsContainer: {
    flex: 1,
    marginTop: 16,
  },
  resultsTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 8,
  },
  htmlContent: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
  },
  suggestionsContainer: {
    position: "absolute",
    top: 66, // Just below the search input
    left: 16,
    right: 16,
    maxHeight: 300,
    backgroundColor:
      Platform.OS === "ios" ? "rgba(255, 255, 255, 0.95)" : "#fff",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
});
