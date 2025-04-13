import React, { useState, useCallback, useEffect } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { useThemeColor } from "@/hooks/useThemeColor";

interface Suggestion {
  id: string;
  text: string;
}

export default function SearchScreen() {
  const [searchText, setSearchText] = useState("");
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [lastValidSuggestions, setLastValidSuggestions] = useState<
    Suggestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastRequestedTerm, setLastRequestedTerm] = useState("");

  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");
  const placeholderColor = useThemeColor({}, "tabIconDefault");
  const accentColor = useThemeColor({}, "tint");

  // Function to filter previous suggestions based on the current search term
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

  // Function to fetch suggestions from ultimate-guitar.com
  const fetchSuggestions = useCallback(
    async (term: string) => {
      if (!term.trim()) {
        setSuggestions([]);
        return;
      }

      // Skip if this exact term was just requested
      if (term === lastRequestedTerm) {
        console.log(`Skipping duplicate request for: "${term}"`);
        return;
      }

      // Update the last requested term
      setLastRequestedTerm(term);
      setIsLoading(true);
      setError(null);

      try {
        // Extract first letter and handle API limitations
        const firstLetter = term.charAt(0).toLowerCase();
        let searchTerm = term.toLowerCase().trim();

        // Replace spaces with underscores for the API request
        const apiSearchTerm = searchTerm.replace(/\s+/g, "_");

        // URL encode the search term
        const encodedSearchTerm = encodeURIComponent(apiSearchTerm);
        const url = `https://www.ultimate-guitar.com/static/article/suggestions/${firstLetter}/${encodedSearchTerm}.js`;

        console.log("Fetching suggestions from:", url);

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (data && data.suggestions && Array.isArray(data.suggestions)) {
          let formattedSuggestions = data.suggestions.map(
            (suggestion: string, index: number) => ({
              id: `suggestion-${index}`,
              text: suggestion,
            })
          );

          // If the original search term had spaces, filter the results
          if (term.includes(" ")) {
            const fullLowercaseTerm = term.toLowerCase().trim();
            formattedSuggestions = formattedSuggestions.filter(
              (suggestion: Suggestion) =>
                suggestion.text.toLowerCase().includes(fullLowercaseTerm)
            );
          }

          setSuggestions(formattedSuggestions);

          // Only update lastValidSuggestions if we got results
          if (formattedSuggestions.length > 0) {
            setLastValidSuggestions(formattedSuggestions);
          } else {
            // If no matching results after filtering, use previous suggestions
            filterPreviousSuggestions(term);
          }
        } else {
          // If no suggestions are found, filter previous suggestions based on the current search term
          filterPreviousSuggestions(term);
        }
      } catch (err) {
        // Extract status code if it's an HTTP error
        const errorMessage = err instanceof Error ? err.message : String(err);
        const statusCodeMatch = errorMessage.match(/status (\d+)/);
        const statusCode = statusCodeMatch
          ? parseInt(statusCodeMatch[1])
          : null;

        if (statusCode === 403) {
          // For 403 errors, treat as info/warning rather than error
          console.info(
            "Search limit reached (403) - using filtered suggestions for:",
            term
          );
        } else {
          // For other errors, still log as error
          console.error("Error fetching suggestions:", err);
        }

        console.log("Using filtered previous suggestions");
        setError(null);

        // Always filter previous suggestions regardless of error type
        if (lastValidSuggestions.length > 0) {
          const lowercaseTerm = term.toLowerCase();
          const filteredSuggestions = lastValidSuggestions.filter(
            (suggestion) =>
              suggestion.text.toLowerCase().includes(lowercaseTerm)
          );
          setSuggestions(filteredSuggestions);
          console.log(
            `Filtered to ${filteredSuggestions.length} suggestions based on "${term}"`
          );
        }
      } finally {
        setIsLoading(false);
      }
    },
    [lastRequestedTerm, lastValidSuggestions]
  );

  // Debounce function to limit API calls while typing
  useEffect(() => {
    // Skip empty searches in the effect
    if (!searchText.trim()) {
      setSuggestions([]);
      return;
    }

    console.log(`Setting up debounce for: "${searchText}"`);
    const debounceTimeout = setTimeout(() => {
      // Store the search term to avoid duplicate calls for the same term
      const currentSearchTerm = searchText.trim();

      // Track this call with a timestamp to detect duplicates
      const callTimestamp = Date.now();
      console.log(
        `Debounce triggered at ${callTimestamp} for: "${currentSearchTerm}"`
      );

      fetchSuggestions(currentSearchTerm);
    }, 500); // Increased from 300ms to 500ms to reduce chance of duplicate calls

    // Clean up timeout on each change
    return () => {
      clearTimeout(debounceTimeout);
    };
  }, [searchText]); // Only depend on searchText, not on fetchSuggestions

  // Function that runs on every input change
  const handleSearchInputChange = useCallback(
    (text: string) => {
      setSearchText(text);
      setError(null);

      // If the text is empty, clear suggestions
      if (!text.trim()) {
        setSuggestions([]);
      }
      // If text changes but no API call is made yet, filter previous suggestions
      else {
        filterPreviousSuggestions(text);
      }

      // Actual fetch happens in the useEffect above with debounce
    },
    [filterPreviousSuggestions]
  );

  // Function that runs when search is performed explicitly (e.g., pressing Enter)
  const performSearch = useCallback(() => {
    if (!searchText.trim()) return;

    // Immediately fetch results when user explicitly performs a search
    fetchSuggestions(searchText);
  }, [searchText, fetchSuggestions]);

  // Function to handle when a suggestion is selected
  const handleSuggestionSelect = useCallback((suggestion: Suggestion) => {
    console.log("Selected suggestion:", suggestion.text);
    setSearchText(suggestion.text);
    // Here you could navigate to a results page or perform additional actions
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor }}>
      <ThemedView style={styles.container}>
        <View style={styles.searchBarContainer}>
          <TextInput
            style={[styles.searchInput, { color: textColor }]}
            placeholder="Search songs, artists..."
            placeholderTextColor={placeholderColor}
            value={searchText}
            onChangeText={handleSearchInputChange}
            onSubmitEditing={performSearch}
            returnKeyType="search"
            autoFocus={true}
          />
        </View>

        {isLoading ? (
          <ThemedView style={styles.centerContent}>
            <ActivityIndicator size="large" color={accentColor} />
          </ThemedView>
        ) : suggestions.length > 0 ? (
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => handleSuggestionSelect(item)}
                activeOpacity={0.7}
              >
                <ThemedView style={styles.resultItem}>
                  <ThemedText style={styles.suggestionText}>
                    {item.text}
                  </ThemedText>
                </ThemedView>
              </TouchableOpacity>
            )}
          />
        ) : searchText ? (
          <ThemedView style={styles.centerContent}>
            <ThemedText>No suggestions found</ThemedText>
          </ThemedView>
        ) : (
          <ThemedView style={styles.centerContent}>
            <ThemedText>Start typing to search</ThemedText>
          </ThemedView>
        )}
      </ThemedView>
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
  errorText: {
    color: "#ff3b30",
    textAlign: "center",
    marginBottom: 20,
  },
});
