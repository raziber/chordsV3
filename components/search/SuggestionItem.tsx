import React from "react";
import { TouchableOpacity, View } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StyleSheet } from "react-native";
import { Suggestion } from "@/types/search";

interface SuggestionItemProps {
  item: Suggestion;
  onSelect: (item: Suggestion) => void;
}

/**
 * Renders a single suggestion item in the suggestion list
 */
export const SuggestionItem: React.FC<SuggestionItemProps> = ({
  item,
  onSelect,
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

const styles = StyleSheet.create({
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
});
