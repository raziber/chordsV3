import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { usePlaylist } from "@/contexts/PlaylistContext";
import { IconSymbol } from "@/components/ui/IconSymbol";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";

export default function LibraryScreen() {
  const colorScheme = useColorScheme();
  const colors = Colors[colorScheme ?? "light"];

  const { playlists, createPlaylist, deletePlaylist, isLoading, error } =
    usePlaylist();

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState("");

  const handleCreatePlaylist = async () => {
    if (!newPlaylistName.trim()) {
      Alert.alert("Error", "Please enter a playlist name");
      return;
    }

    try {
      await createPlaylist(newPlaylistName.trim());
      setNewPlaylistName("");
      setShowCreateModal(false);
    } catch (error) {
      Alert.alert("Error", "Failed to create playlist");
    }
  };

  const handleDeletePlaylist = (playlistId: string, playlistName: string) => {
    Alert.alert(
      "Delete Playlist",
      `Are you sure you want to delete "${playlistName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deletePlaylist(playlistId),
        },
      ]
    );
  };

  const renderPlaylistItem = ({ item }: { item: any }) => (
    <View style={[styles.playlistItem, { backgroundColor: colors.background }]}>
      <View style={styles.playlistInfo}>
        <IconSymbol name="music.note.list" size={24} color={colors.text} />
        <View style={styles.playlistDetails}>
          <Text style={[styles.playlistName, { color: colors.text }]}>
            {item.name}
          </Text>
          <Text style={[styles.songCount, { color: colors.tabIconDefault }]}>
            {item.songIds.length} song{item.songIds.length !== 1 ? "s" : ""}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => handleDeletePlaylist(item.id, item.name)}
        style={styles.deleteButton}
      >
        <IconSymbol name="trash" size={20} color={colors.tabIconDefault} />
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <Text style={[styles.loadingText, { color: colors.text }]}>
          Loading playlists...
        </Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>My Library</Text>
        <TouchableOpacity
          onPress={() => setShowCreateModal(true)}
          style={[styles.addButton, { backgroundColor: colors.tint }]}
        >
          <IconSymbol name="plus" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {error && (
        <Text style={[styles.errorText, { color: "red" }]}>{error}</Text>
      )}

      {playlists.length === 0 ? (
        <View style={styles.emptyState}>
          <IconSymbol
            name="music.note.list"
            size={64}
            color={colors.tabIconDefault}
          />
          <Text style={[styles.emptyText, { color: colors.tabIconDefault }]}>
            No playlists yet
          </Text>
          <Text style={[styles.emptySubtext, { color: colors.tabIconDefault }]}>
            Create your first playlist to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={playlists}
          renderItem={renderPlaylistItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <Modal
        visible={showCreateModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.background },
            ]}
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              Create New Playlist
            </Text>
            <TextInput
              style={[
                styles.textInput,
                {
                  borderColor: colors.tabIconDefault,
                  color: colors.text,
                },
              ]}
              placeholder="Playlist name"
              placeholderTextColor={colors.tabIconDefault}
              value={newPlaylistName}
              onChangeText={setNewPlaylistName}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                style={[styles.modalButton, styles.cancelButton]}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreatePlaylist}
                style={[
                  styles.modalButton,
                  styles.createButton,
                  { backgroundColor: colors.tint },
                ]}
              >
                <Text style={styles.createButtonText}>Create</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    fontFamily: "Inter_18pt-Bold",
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    textAlign: "center",
    marginTop: 40,
    fontSize: 16,
  },
  errorText: {
    textAlign: "center",
    margin: 16,
    fontSize: 14,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "600",
    marginTop: 16,
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 16,
    marginTop: 8,
    textAlign: "center",
  },
  listContainer: {
    padding: 16,
  },
  playlistItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    marginBottom: 8,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  playlistInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  playlistDetails: {
    marginLeft: 12,
    flex: 1,
  },
  playlistName: {
    fontSize: 18,
    fontWeight: "600",
    fontFamily: "Inter_18pt-Medium",
  },
  songCount: {
    fontSize: 14,
    marginTop: 2,
  },
  deleteButton: {
    padding: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    padding: 24,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 16,
    textAlign: "center",
  },
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 4,
  },
  cancelButton: {
    backgroundColor: "#f0f0f0",
  },
  cancelButtonText: {
    textAlign: "center",
    color: "#666",
    fontWeight: "600",
  },
  createButton: {
    // backgroundColor set dynamically
  },
  createButtonText: {
    textAlign: "center",
    color: "white",
    fontWeight: "600",
  },
});
