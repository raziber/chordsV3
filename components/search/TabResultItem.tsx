import React, { useCallback, useMemo, useState } from "react";
import {
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";

interface TabResultItemProps {
  item: TabResult;
  onPress?: (item: TabResult) => void;
  onAddPress?: (item: TabResult) => void;
  onMenuPress?: (item: TabResult) => void;
  isLiked?: boolean; // Optional prop to indicate if song is already liked
}

// Helper function to extract votes display text
const getVotesDisplay = (votes: number | undefined): string => {
  return votes ? `${votes} votes` : "";
};

// Helper function to extract cover image URL
const getCoverImageUrl = (item: TabResult): string | null => {
  // Check if album cover exists and has the album cover flag
  if (item.album_cover?.has_album_cover && item.album_cover.web_album_cover) {
    if (typeof item.album_cover.web_album_cover === "string") {
      return item.album_cover.web_album_cover;
    } else if (item.album_cover.web_album_cover.small) {
      return item.album_cover.web_album_cover.small;
    }
  }

  // Otherwise check if artist cover exists and has the artist cover flag
  if (
    item.artist_cover?.has_artist_cover &&
    item.artist_cover.web_artist_cover
  ) {
    if (typeof item.artist_cover.web_artist_cover === "string") {
      return item.artist_cover.web_artist_cover;
    } else if (item.artist_cover.web_artist_cover.small) {
      return item.artist_cover.web_artist_cover.small;
    }
  }

  return null;
};

const PLACEHOLDER_IMAGE_URL =
  "https://www.ultimate-guitar.com/static/s3/ugdb/media/cover/artist/8/8098662f1fec03c4e12ffd240e7bfe75/primary-cover.jpg@300";

/**
 * Component to display an individual search result
 */
export const TabResultItem: React.FC<TabResultItemProps> = ({
  item,
  onPress,
  onAddPress,
  onMenuPress,
  isLiked = false,
}) => {
  const [isAddingToPlaylist, setIsAddingToPlaylist] = useState(false);
  const [addButtonPressed, setAddButtonPressed] = useState(false);

  // Memoize computed values to prevent recalculation on each render
  const { votesDisplay, coverImageUrl } = useMemo(
    () => ({
      votesDisplay: getVotesDisplay(item.votes),
      coverImageUrl: getCoverImageUrl(item),
    }),
    [item.votes, item.album_cover, item.artist_cover]
  );

  const handlePress = useCallback(() => {
    onPress?.(item);
  }, [item, onPress]);

  const handleAddPress = useCallback(async () => {
    if (isAddingToPlaylist || !onAddPress) return;

    try {
      // Haptic feedback on press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      setIsAddingToPlaylist(true);
      setAddButtonPressed(true);

      await onAddPress(item);

      // Brief visual feedback
      setTimeout(() => {
        setAddButtonPressed(false);
      }, 200);
    } catch (error) {
      console.error("Error adding to playlist:", error);
      setAddButtonPressed(false);
    } finally {
      setIsAddingToPlaylist(false);
    }
  }, [item, onAddPress, isAddingToPlaylist]);

  const handleMenuPress = useCallback(() => {
    if (onMenuPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onMenuPress(item);
    }
  }, [item, onMenuPress]);
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.tabResultItem}
      onPress={handlePress}
    >
      <View style={styles.songInfoContainer}>
        <ThemedView style={styles.tabImage}>
          <Image
            source={{ uri: coverImageUrl || PLACEHOLDER_IMAGE_URL }}
            style={styles.tabImage}
            resizeMode={coverImageUrl ? "cover" : "contain"}
          />
        </ThemedView>
        <View style={styles.tabContentContainer}>
          <ThemedText style={styles.tabSongName} numberOfLines={1}>
            {item.song_name}
          </ThemedText>
          <View style={styles.tabMetadata}>
            <ThemedText style={styles.metadataText}>
              {item.artist_name || ""}
            </ThemedText>
            {votesDisplay && (
              <ThemedText style={[styles.metadataText, { marginLeft: 4 }]}>
                • {votesDisplay}
              </ThemedText>
            )}
          </View>
        </View>
      </View>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleMenuPress}
          accessibilityLabel="More options"
          accessibilityRole="button"
        >
          <Ionicons name="ellipsis-vertical" size={24} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.actionButton,
            addButtonPressed && styles.actionButtonPressed,
            isLiked && styles.actionButtonLiked,
          ]}
          onPress={handleAddPress}
          disabled={isAddingToPlaylist}
          accessibilityLabel={
            isAddingToPlaylist
              ? "Adding to favorites..."
              : isLiked
              ? "Remove from favorites"
              : "Add to favorites"
          }
          accessibilityRole="button"
          accessibilityState={{ disabled: isAddingToPlaylist }}
        >
          {isAddingToPlaylist ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Ionicons
              name={
                isLiked
                  ? "heart"
                  : addButtonPressed
                  ? "add-circle"
                  : "add-circle-outline"
              }
              size={24}
              color={
                isLiked ? "#FF3B30" : addButtonPressed ? "#007AFF" : "#999"
              }
            />
          )}
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // =====================================================
  // 🏗️  MAIN CONTAINER STYLES
  // =====================================================
  tabResultItem: {
    height: 60,
    width: "100%",
    paddingHorizontal: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  songInfoContainer: {
    flexDirection: "row",
    alignItems: "center",
    height: "100%",
    flex: 1,
  },
  buttonsContainer: {
    height: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingRight: 8,
  },

  // =====================================================
  // 🖼️  IMAGE STYLES
  // =====================================================
  tabImage: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
  },

  // =====================================================
  // 📦  CONTENT CONTAINER STYLES
  // =====================================================
  tabContentContainer: {
    height: "100%",
    marginLeft: 8,
    justifyContent: "center",
    flex: 1,
    flexDirection: "column",
  },
  tabMetadata: {
    flexDirection: "row",
    alignItems: "center",
  }, // =====================================================
  // 📝  TEXT STYLES
  // =====================================================
  tabSongName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    marginBottom: -4, // a workaround for getting the text closer vertically
    color: "#FFFFFF",
  }, // Base style for metadata text (artist name, votes, rating, etc.)
  metadataText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
  }, // =====================================================
  // 🔘  BUTTON STYLES
  // =====================================================
  actionButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 20,
  },
  actionButtonPressed: {
    backgroundColor: "rgba(0, 122, 255, 0.1)",
    transform: [{ scale: 0.95 }],
  },
  actionButtonLiked: {
    backgroundColor: "rgba(255, 59, 48, 0.1)",
  },
});
