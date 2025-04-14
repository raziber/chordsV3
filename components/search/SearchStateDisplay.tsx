import React from "react";
import { ActivityIndicator, StyleSheet } from "react-native";
import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";

interface SearchStateDisplayProps {
  isLoading: boolean;
  hasSearchText: boolean;
  hasSuggestions: boolean;
  accentColor: string;
}

/**
 * Component to display loading and empty states in the search screen
 */
export const SearchStateDisplay: React.FC<SearchStateDisplayProps> = ({
  isLoading,
  hasSearchText,
  hasSuggestions,
  accentColor,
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

const styles = StyleSheet.create({
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
