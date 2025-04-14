import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  FlatList,
  ActivityIndicator,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Components
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SuggestionItem } from "@/components/search/SuggestionItem";
import { TabResultItem } from "@/components/search/TabResultItem";
import { SearchStateDisplay } from "@/components/search/SearchStateDisplay";

// Utilities and hooks
import { useThemeColor } from "@/hooks/useThemeColor";
import { extractJsonFromHtml } from "@/lib/search/extractJsonFromHtml";
import {
  filterPreviousSuggestions,
  filterResults,
} from "@/lib/search/filterUtils";
import { fetchSuggestions } from "@/lib/search/fetchSuggestions";

// Types
import { Suggestion, SearchResult, TabResult } from "@/types/search";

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
  const [parsedResults, setParsedResults] = useState<string | null>(null);
  const [tabResults, setTabResults] = useState<TabResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);

  // Reference to the TextInput for keyboard management
  const searchInputRef = useRef<TextInput>(null);

  // Theme colors
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // Custom hook to handle fetching suggestions
  const fetchSuggestionsHandler = useCallback(
    async (term: string) => {
      await fetchSuggestions(term, lastRequestedTerm, lastValidSuggestions, {
        setSuggestions,
        setLastValidSuggestions,
        setIsLoading,
        setError,
        setLastRequestedTerm,
      });
    },
    [lastRequestedTerm, lastValidSuggestions]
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
    setParsedResults(null);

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

      // Extract JSON data from HTML
      const extractedJson = extractJsonFromHtml(htmlContent);
      setParsedResults(extractedJson);

      if (extractedJson) {
        try {
          // Try to parse the JSON into an object for the FlatList
          const parsedResults = JSON.parse(extractedJson);

          // Use our centralized filter function to process results
          const uniqueResults = filterResults(parsedResults);

          setTabResults(uniqueResults);
          console.log(
            `Successfully processed ${uniqueResults.length} unique search results (filtered from ${parsedResults.length} total)`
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
      setError(
        `Failed to fetch search results: ${
          err instanceof Error ? err.message : String(err)
        }`
      );
      setTabResults([]);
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
      fetchSuggestionsHandler(searchText.trim());
    }, 500);

    return () => clearTimeout(debounceTimeout);
  }, [searchText, fetchSuggestionsHandler]);

  // Handle input changes
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);

      if (!text.trim()) {
        setSuggestions([]);
      } else {
        const filtered = filterPreviousSuggestions(lastValidSuggestions, text);
        setSuggestions(filtered);
      }
    },
    [lastValidSuggestions]
  );

  // Handle explicit search (pressing Enter)
  const performSearch = useCallback(() => {
    if (searchText.trim()) {
      fetchSuggestionsHandler(searchText);
    }
  }, [searchText, fetchSuggestionsHandler]);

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
          ) : tabResults.length > 0 ? (
            <FlatList
              data={tabResults}
              keyExtractor={(item, index) =>
                item.id?.toString() || `result-${index}`
              }
              renderItem={({ item }) => <TabResultItem item={item} />}
              ListHeaderComponent={
                <ThemedText style={styles.resultsTitle}>
                  Search Results ({tabResults.length})
                </ThemedText>
              }
            />
          ) : suggestions.length > 0 ? (
            <FlatList
              data={suggestions}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <SuggestionItem item={item} onSelect={handleSuggestionSelect} />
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
  resultsTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 8,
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
