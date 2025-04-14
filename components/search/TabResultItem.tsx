import React, { useState } from "react";
import { TouchableOpacity, View, Image, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";
import { OverlayModal } from "@/components/ui/OverlayModal";

interface TabResultItemProps {
  item: TabResult;
  onPress?: (item: TabResult) => void;
}

/**
 * Component to display an individual search result
 */
export const TabResultItem: React.FC<TabResultItemProps> = ({
  item,
  onPress,
}) => {
  const [showModal, setShowModal] = useState(false);

  // Rating and votes display
  const ratingDisplay = item.rating
    ? `★ ${parseFloat(item.rating.toString()).toFixed(1)}`
    : "";

  const votesDisplay = item.votes ? `(${item.votes} votes)` : "";

  // Determine which cover image to show
  let coverImageUrl = null;

  // Check if album cover exists and has the album cover flag
  if (
    item.album_cover &&
    item.album_cover.has_album_cover &&
    item.album_cover.web_album_cover
  ) {
    // Handle the object structure correctly
    if (typeof item.album_cover.web_album_cover === "string") {
      coverImageUrl = item.album_cover.web_album_cover;
    } else if (item.album_cover.web_album_cover.small) {
      // If it's an object with a small property
      coverImageUrl = item.album_cover.web_album_cover.small;
    }
  }
  // Otherwise check if artist cover exists and has the artist cover flag
  else if (
    item.artist_cover &&
    item.artist_cover.has_artist_cover &&
    item.artist_cover.web_artist_cover
  ) {
    // Handle the object structure correctly
    if (typeof item.artist_cover.web_artist_cover === "string") {
      coverImageUrl = item.artist_cover.web_artist_cover;
    } else if (item.artist_cover.web_artist_cover.small) {
      // If it's an object with a small property
      coverImageUrl = item.artist_cover.web_artist_cover.small;
    }
  }

  // Use a placeholder if no valid cover image is found
  const placeholderImageUrl =
    "https://www.ultimate-guitar.com/static/s3/ugdb/media/cover/artist/8/8098662f1fec03c4e12ffd240e7bfe75/primary-cover.jpg@300";

  const handlePress = () => {
    console.log("[TabResultItem] Item pressed:", item.song_name);

    // Always show the modal overlay with the item data
    setShowModal(true);
    console.log("[TabResultItem] setShowModal called with:", true);

    // If there's an onPress handler, also call it
    if (onPress) {
      console.log("[TabResultItem] onPress prop exists, calling it");
      onPress(item);
    }
  };

  console.log("[TabResultItem] Rendering with showModal state:", showModal);

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.7}
        style={styles.tabResultItem}
        onPress={handlePress}
      >
        <View style={styles.tabResultContainer}>
          <View style={styles.tabImageContainer}>
            <ThemedView style={styles.tabImagePlaceholder}>
              <Image
                source={{ uri: coverImageUrl || placeholderImageUrl }}
                style={styles.tabImage}
                resizeMode={coverImageUrl ? "cover" : "contain"}
              />
            </ThemedView>
          </View>

          <View style={styles.tabContentContainer}>
            <View style={styles.tabResultHeader}>
              <ThemedText style={styles.tabSongName}>
                {item.song_name}
              </ThemedText>
              <ThemedText style={styles.tabRating}>
                {ratingDisplay} {votesDisplay}
              </ThemedText>
            </View>

            <ThemedText style={styles.tabArtistName}>
              {item.artist_name}
            </ThemedText>

            <View style={styles.tabMetadata}>
              <ThemedText style={styles.tabType}>{item.type || ""}</ThemedText>
              {item.difficulty && (
                <ThemedText style={styles.tabDifficulty}>
                  • {item.difficulty}
                </ThemedText>
              )}
            </View>
          </View>
        </View>
      </TouchableOpacity>

      {/* Overlay Modal */}
      <OverlayModal
        isVisible={showModal}
        onClose={() => {
          console.log("[TabResultItem] Modal onClose triggered");
          setShowModal(false);
        }}
        jsonData={item}
      />
    </>
  );
};

const styles = StyleSheet.create({
  tabResultItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  tabResultContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  tabImageContainer: {
    marginRight: 16,
  },
  tabImagePlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: "hidden",
    backgroundColor: "#e0e0e0",
    justifyContent: "center",
    alignItems: "center",
  },
  tabImage: {
    width: "100%",
    height: "100%",
  },
  tabContentContainer: {
    flex: 1,
  },
  tabResultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabSongName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    flex: 1,
    marginRight: 8,
  },
  tabRating: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabArtistName: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#555",
    marginTop: 4,
  },
  tabMetadata: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 4,
  },
  tabType: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
  },
  tabDifficulty: {
    fontSize: 12,
    fontFamily: "Inter_18pt-Regular",
    color: "#777",
    marginLeft: 4,
  },
});
