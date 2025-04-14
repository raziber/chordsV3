import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  useEffect,
} from "react";
import { TouchableOpacity, View, Image, StyleSheet, Text } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { TabResult } from "@/types/search";
import { OverlayModal } from "@/components/ui/OverlayModal";

// Debug counter to track component instances
let instanceCounter = 0;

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
  const instanceId = useRef(`tabitem-${++instanceCounter}`).current;
  const renderCount = useRef(0);
  const [showModal, setShowModal] = useState(false);

  console.log(
    `[DEBUG][${instanceId}] Rendering TabResultItem (count: ${++renderCount.current})`
  );
  console.log(
    `[DEBUG][${instanceId}] Song: ${item.song_name}, Artist: ${item.artist_name}, showModal: ${showModal}`
  );

  // Track state changes between renders
  const prevShowModal = useRef(showModal);
  useEffect(() => {
    // Only log if state changed
    if (prevShowModal.current !== showModal) {
      console.log(
        `[DEBUG][${instanceId}] showModal changed: ${prevShowModal.current} → ${showModal}`
      );
      prevShowModal.current = showModal;
    }
  }, [showModal, instanceId]);

  // Memoize computed values to prevent recalculation on each render
  const { ratingDisplay, votesDisplay, coverImageUrl } = useMemo(() => {
    console.log(`[DEBUG][${instanceId}] Computing derived values`);

    // Rating and votes display
    const ratingText = item.rating
      ? `★ ${parseFloat(item.rating.toString()).toFixed(1)}`
      : "";

    const votesText = item.votes ? `(${item.votes} votes)` : "";

    // Determine which cover image to show
    let imgUrl = null;

    // Check if album cover exists and has the album cover flag
    if (
      item.album_cover &&
      item.album_cover.has_album_cover &&
      item.album_cover.web_album_cover
    ) {
      // Handle the object structure correctly
      if (typeof item.album_cover.web_album_cover === "string") {
        imgUrl = item.album_cover.web_album_cover;
      } else if (item.album_cover.web_album_cover.small) {
        // If it's an object with a small property
        imgUrl = item.album_cover.web_album_cover.small;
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
        imgUrl = item.artist_cover.web_artist_cover;
      } else if (item.artist_cover.web_artist_cover.small) {
        // If it's an object with a small property
        imgUrl = item.artist_cover.web_artist_cover.small;
      }
    }

    return {
      ratingDisplay: ratingText,
      votesDisplay: votesText,
      coverImageUrl: imgUrl,
    };
  }, [
    item.rating,
    item.votes,
    item.album_cover,
    item.artist_cover,
    instanceId,
  ]);

  // Use a placeholder if no valid cover image is found
  const placeholderImageUrl =
    "https://www.ultimate-guitar.com/static/s3/ugdb/media/cover/artist/8/8098662f1fec03c4e12ffd240e7bfe75/primary-cover.jpg@300";

  const handlePress = useCallback(() => {
    console.log(`[DEBUG][${instanceId}] Item pressed: ${item.song_name}`);

    // Set modal visibility to true
    setShowModal(true);

    // If there's an onPress handler, also call it
    if (onPress) {
      console.log(`[DEBUG][${instanceId}] Calling parent onPress handler`);
      onPress(item);
    }
  }, [item, onPress, instanceId]);

  const handleClose = useCallback(() => {
    console.log(`[DEBUG][${instanceId}] Modal closing`);
    setShowModal(false);
  }, [instanceId]);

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
              <ThemedText style={styles.tabSongName} numberOfLines={1}>
                {item.song_name}
              </ThemedText>
              <ThemedText style={styles.tabRating}>
                {ratingDisplay} {votesDisplay}
              </ThemedText>
            </View>

            <ThemedText style={styles.tabArtistName} numberOfLines={1}>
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

            {/* Small debug indicator */}
            <Text style={styles.debugIndicator}>
              #{instanceId.split("-")[1]} (renders: {renderCount.current})
            </Text>
          </View>
        </View>
      </TouchableOpacity>

      {/* Always render the modal but control visibility with isVisible prop */}
      <OverlayModal
        isVisible={showModal}
        onClose={handleClose}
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
  debugIndicator: {
    fontSize: 10,
    color: "#888",
    fontFamily: "monospace",
    marginTop: 4,
    opacity: 0.7,
  },
});
