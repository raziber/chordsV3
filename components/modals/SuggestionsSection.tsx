/**
 * Suggestions section component for SongDetailModal
 * Author: Razi Berg
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Song } from "@/types/song";

interface SuggestionsSectionProps {
  /** Current song displayed in the modal */
  song: Song;
}

export const SuggestionsSection: React.FC<SuggestionsSectionProps> = ({ song }) => {
  // Currently the song prop isn't used, but will be utilized
  // when suggestions functionality is implemented
  void song;
  return (
    <View style={styles.suggestionsSection}>
      <ThemedText style={styles.suggestionsSectionTitle}>
        What to play next
      </ThemedText>
      <View style={styles.suggestionsContainer}>
        {/* TODO: Add suggestions content here */}
        <ThemedText style={styles.suggestionsPlaceholder}>
          Suggestions will be implemented here
        </ThemedText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  suggestionsSection: {
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  suggestionsSectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 16,
    color: "#00eeFF",
  },
  suggestionsContainer: {
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    padding: 16,
    minHeight: 100,
  },
  suggestionsPlaceholder: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    textAlign: "center",
  },
});
