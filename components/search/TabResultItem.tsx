import React, { useCallback, useMemo } from "react";
import { TouchableOpacity, View, Image, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";

interface TabResultItemProps {
  item: TabResult;
  onPress?: (item: TabResult) => void;
}

// Helper function to extract rating display text
const getRatingDisplay = (rating: number | string | undefined): string => {
  return rating ? `★ ${parseFloat(rating.toString()).toFixed(1)}` : "";
};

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
}) => {
  // Memoize computed values to prevent recalculation on each render
  const { ratingDisplay, votesDisplay, coverImageUrl } = useMemo(
    () => ({
      ratingDisplay: getRatingDisplay(item.rating),
      votesDisplay: getVotesDisplay(item.votes),
      coverImageUrl: getCoverImageUrl(item),
    }),
    [item.rating, item.votes, item.album_cover, item.artist_cover]
  );

  const handlePress = useCallback(() => {
    onPress?.(item);
  }, [item, onPress]);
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
        </ThemedView>{" "}
        <View style={styles.tabContentContainer}>
          <ThemedText style={styles.tabSongName} numberOfLines={1}>
            {item.song_name}
          </ThemedText>

          <View style={styles.tabMetadata}>
            <ThemedText style={styles.tabArtistName}>
              {item.artist_name || ""}
            </ThemedText>
            {votesDisplay && (
              <ThemedText style={styles.tabVotes}>• {votesDisplay}</ThemedText>
            )}
          </View>
        </View>
      </View>

      <View style={styles.buttonsContainer}>
        <ThemedText style={styles.tabRating}>{ratingDisplay}</ThemedText>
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
  },

  // =====================================================
  // 📝  TEXT STYLES
  // =====================================================
  tabSongName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    marginBottom: -4,
    color: "#FFFFFF",
  },
  tabArtistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabRating: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabType: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabVotes: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
    marginLeft: 4,
  },
});
