import React, { useCallback, useMemo, useState, useEffect } from "react";
import {
  TouchableOpacity,
  View,
  Image,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Audio } from "expo-audio";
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
  const [addButtonPressed, setAddButtonPressed] = useState(false);
  const [localIsLiked, setLocalIsLiked] = useState(isLiked);
  const [isProcessing, setIsProcessing] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  // Update local state when the prop changes
  React.useEffect(() => {
    setLocalIsLiked(isLiked);
  }, [isLiked]);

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
    if (!onAddPress || isProcessing) return;

    const originalState = localIsLiked;

    try {
      // Haptic feedback on press
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Prevent multiple rapid clicks
      setIsProcessing(true);

      // Immediately update the visual state for instant feedback
      setLocalIsLiked(!localIsLiked);
      setAddButtonPressed(true);

      await onAddPress(item);

      // Brief visual feedback
      setTimeout(() => {
        setAddButtonPressed(false);
      }, 200);
    } catch (error) {
      console.error("Error adding to playlist:", error);
      // Revert the visual state on error to original state
      setLocalIsLiked(originalState);
      setAddButtonPressed(false);
    } finally {
      // Allow new clicks after a short delay
      setTimeout(() => {
        setIsProcessing(false);
      }, 500);
    }
  }, [item, onAddPress, localIsLiked, isProcessing]);

  const handleMenuPress = useCallback(() => {
    if (onMenuPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onMenuPress(item);
    }
  }, [item, onMenuPress]);

  const handlePlayPreview = useCallback(async () => {
    if (!item.preview) return;
    try {
      if (isPlaying) {
        await sound?.pauseAsync();
        setIsPlaying(false);
      } else {
        setIsPreviewLoading(true);
        if (sound) {
          await sound.unloadAsync();
        }
        const { sound: newSound } = await Audio.Sound.createAsync(
          { uri: item.preview },
          { shouldPlay: true }
        );
        setSound(newSound);
        setIsPlaying(true);
      }
    } catch (err) {
      console.error("Error playing preview", err);
    } finally {
      setIsPreviewLoading(false);
    }
  }, [item.preview, isPlaying, sound]);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);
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
          onPress={handlePlayPreview}
          accessibilityLabel="Play preview"
          accessibilityRole="button"
        >
          {isPreviewLoading ? (
            <ActivityIndicator size="small" color="#999" />
          ) : (
            <Ionicons name={isPlaying ? "pause" : "play"} size={24} color="#999" />
          )}
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={handleMenuPress}
          accessibilityLabel="More options"
          accessibilityRole="button"
        >
          <Ionicons name="ellipsis-vertical" size={24} color="#999" />
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton]}
          onPress={handleAddPress}
          accessibilityLabel={
            localIsLiked ? "Remove from favorites" : "Add to favorites"
          }
          accessibilityRole="button"
        >
          <Ionicons
            name={localIsLiked ? "checkmark-circle" : "add-circle-outline"}
            size={24}
            color={localIsLiked ? "#4CAF50" : "#999"}
          />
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
});
