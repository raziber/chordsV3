/**
 * Test Component for AddToPlaylistModal Integration
 *
 * This component demonstrates how to use the AddToPlaylistModal
 * with the database integration. You can use this to test the modal.
 */

import React, { useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { SongOptionsModal } from "@/components/modals/SongOptionsModal";
import { TabResult } from "@/types/search";

const TestAddToPlaylistModal: React.FC = () => {
  const [isModalVisible, setIsModalVisible] = useState(false);

  // Sample song data for testing
  const testSong: TabResult = {
    song_id: "test-123",
    song_name: "Test Song",
    artist_name: "Test Artist",
    tab_url: "https://example.com/test-tab",
    votes: 42,
    type: "Chords",
  };

  const handleOpenModal = () => {
    setIsModalVisible(true);
  };

  const handleCloseModal = () => {
    setIsModalVisible(false);
  };

  const handleAddToPlaylist = (song: TabResult) => {
    console.log("🎵 Add to playlist callback:", song.song_name);
    // The actual playlist addition is handled inside AddToPlaylistModal now
  };

  const handleOtherActions = (actionName: string, song: TabResult) => {
    console.log(`🎵 ${actionName}:`, song.song_name);
    // Handle other actions as needed
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Test Add To Playlist Modal</ThemedText>

      <TouchableOpacity style={styles.button} onPress={handleOpenModal}>
        <ThemedText style={styles.buttonText}>Open Song Options</ThemedText>
      </TouchableOpacity>

      <View style={styles.instructions}>
        <ThemedText style={styles.instructionTitle}>How to test:</ThemedText>
        <ThemedText style={styles.instructionText}>
          1. Tap "Open Song Options" above
        </ThemedText>
        <ThemedText style={styles.instructionText}>
          2. Tap "Add to playlist" option
        </ThemedText>{" "}
        <ThemedText style={styles.instructionText}>
          3. You should see your actual playlists from the database
        </ThemedText>
        <ThemedText style={styles.instructionText}>
          4. Try the "New playlist" button to create a new playlist
        </ThemedText>
        <ThemedText style={styles.instructionText}>
          5. Select playlists and tap "Done"
        </ThemedText>
        <ThemedText style={styles.instructionText}>
          6. Check console logs for success messages
        </ThemedText>
      </View>

      <SongOptionsModal
        visible={isModalVisible}
        onClose={handleCloseModal}
        song={testSong}
        onAddToPlaylist={handleAddToPlaylist}
        onAddToQueue={(song) => handleOtherActions("Add to queue", song)}
        onPlayNext={(song) => handleOtherActions("Play next", song)}
        onShare={(song) => handleOtherActions("Share", song)}
        onDownload={(song) => handleOtherActions("Download", song)}
        onReport={(song) => handleOtherActions("Report", song)}
      />
    </ThemedView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 24,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 30,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginBottom: 30,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_18pt-SemiBold",
  },
  instructions: {
    backgroundColor: "#2C2C2E",
    padding: 20,
    borderRadius: 12,
    width: "100%",
    maxWidth: 400,
  },
  instructionTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-SemiBold",
    marginBottom: 12,
    color: "#FFFFFF",
  },
  instructionText: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    marginBottom: 8,
    lineHeight: 20,
  },
});

export default TestAddToPlaylistModal;
