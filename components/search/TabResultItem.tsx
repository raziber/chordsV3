import React from "react";
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Image,
  ImageSourcePropType,
} from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";

// Type icons for different tab types
const typeIcons: { [key: string]: ImageSourcePropType } = {
  // Add your icons for different tab types here
  // For example: chords: require('@/assets/images/chord-icon.png'),
};

interface TabResultItemProps {
  item: TabResult;
  onPress: (item: TabResult) => void;
}

export function TabResultItem({ item, onPress }: TabResultItemProps) {
  // Format the rating to display as stars
  const formatRating = (rating: number) => {
    return "★".repeat(Math.round(rating)) + "☆".repeat(5 - Math.round(rating));
  };

  const handlePress = () => {
    console.log(`TabResultItem: pressing item ${item.song_name}`);
    onPress(item);
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.7}
    >
      <ThemedView style={styles.content}>
        <View style={styles.mainContent}>
          <ThemedText style={styles.songName}>{item.song_name}</ThemedText>
          <ThemedText style={styles.artistName}>{item.artist_name}</ThemedText>

          <View style={styles.metaRow}>
            <ThemedText style={styles.tabType}>{item.type}</ThemedText>
            <View style={styles.separator} />
            <ThemedText style={styles.rating}>
              {formatRating(parseFloat(item.rating || "0"))}
            </ThemedText>
          </View>
        </View>

        {typeIcons[item.type?.toLowerCase()] && (
          <Image
            source={typeIcons[item.type?.toLowerCase()]}
            style={styles.typeIcon}
          />
        )}
      </ThemedView>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
  },
  content: {
    flexDirection: "row",
    padding: 12,
  },
  mainContent: {
    flex: 1,
  },
  songName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Medium",
    marginBottom: 2,
  },
  artistName: {
    fontSize: 14,
    opacity: 0.7,
    fontFamily: "Inter_18pt-Regular",
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  tabType: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    opacity: 0.6,
    backgroundColor: "#f5f5f5",
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  separator: {
    width: 8,
  },
  rating: {
    fontSize: 12,
    color: "#FFC107",
  },
  typeIcon: {
    width: 24,
    height: 24,
    marginLeft: 12,
  },
});
