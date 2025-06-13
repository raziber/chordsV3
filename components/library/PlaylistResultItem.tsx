import React, { useCallback } from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";

export interface PlaylistItemData {
  id: string;
  name: string;
  songCount: number;
  isDefault?: boolean;
}

interface PlaylistResultItemProps {
  item: PlaylistItemData;
  onPress?: (item: PlaylistItemData) => void;
  onMenuPress?: (item: PlaylistItemData) => void;
}

/**
 * Component to display an individual playlist item
 */
export const PlaylistResultItem: React.FC<PlaylistResultItemProps> = ({
  item,
  onPress,
  onMenuPress,
}) => {
  const handlePress = useCallback(() => {
    onPress?.(item);
  }, [item, onPress]);

  const handleMenuPress = useCallback(() => {
    if (onMenuPress) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      onMenuPress(item);
    }
  }, [item, onMenuPress]);

  const getPlaylistIcon = () => {
    if (item.isDefault && item.id === "liked-songs") {
      return "heart";
    }
    return "musical-notes";
  };

  const getPlaylistIconColor = () => {
    if (item.isDefault && item.id === "liked-songs") {
      return "#FF4081";
    }
    return "#00eeFF";
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      style={styles.playlistResultItem}
      onPress={handlePress}
    >
      <View style={styles.playlistInfoContainer}>
        <ThemedView style={styles.playlistIcon}>
          <Ionicons
            name={getPlaylistIcon()}
            size={24}
            color={getPlaylistIconColor()}
          />
        </ThemedView>
        <View style={styles.playlistContentContainer}>
          <ThemedText style={styles.playlistName} numberOfLines={1}>
            {item.name}
          </ThemedText>
          <View style={styles.playlistMetadata}>
            <ThemedText style={styles.metadataText}>
              {item.songCount} {item.songCount === 1 ? "song" : "songs"}
            </ThemedText>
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
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // =====================================================
  // 🏗️  MAIN CONTAINER STYLES
  // =====================================================
  playlistResultItem: {
    height: 60,
    width: "100%",
    paddingHorizontal: 0,
    flexDirection: "row",
    alignItems: "center",
  },
  playlistInfoContainer: {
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
  // 🖼️  ICON STYLES
  // =====================================================
  playlistIcon: {
    width: 50,
    height: 50,
    borderRadius: 4,
    overflow: "hidden",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#2a2a2a",
  },

  // =====================================================
  // 📦  CONTENT CONTAINER STYLES
  // =====================================================
  playlistContentContainer: {
    height: "100%",
    marginLeft: 8,
    justifyContent: "center",
    flex: 1,
    flexDirection: "column",
  },
  playlistMetadata: {
    flexDirection: "row",
    alignItems: "center",
  },

  // =====================================================
  // 📝  TEXT STYLES
  // =====================================================
  playlistName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    marginBottom: -4,
    color: "#FFFFFF",
  },
  metadataText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
  },

  // =====================================================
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
