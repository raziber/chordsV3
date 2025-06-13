/**
 * Example: Simple Song List Component
 *
 * This shows how easy it is to create a song list anywhere in your app
 * using the SongItem component. No complex setup required!
 */

import React, { useState } from "react";
import { FlatList, View, StyleSheet } from "react-native";
import { SongItem } from "@/components/SongItem";
import { ThemedText } from "@/components/ThemedText";
import { TabResult } from "@/types/search";

interface SimpleSongListProps {
  songs: TabResult[];
  title?: string;
}

export const SimpleSongList: React.FC<SimpleSongListProps> = ({
  songs,
  title = "Songs",
}) => {
  const [likedSongs, setLikedSongs] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);

  const handleLikedChange = (song: TabResult, isLiked: boolean) => {
    const songId = song.song_id?.toString() || song.song_name || "";

    if (isLiked) {
      setLikedSongs((prev) => new Set(prev).add(songId));
    } else {
      setLikedSongs((prev) => {
        const newSet = new Set(prev);
        newSet.delete(songId);
        return newSet;
      });
    }
  };

  const handleError = (errorMessage: string) => {
    setError(errorMessage);
    // Clear error after 3 seconds
    setTimeout(() => setError(null), 3000);
  };

  return (
    <View style={styles.container}>
      <ThemedText style={styles.title}>{title}</ThemedText>

      {error && <ThemedText style={styles.error}>{error}</ThemedText>}

      <FlatList
        data={songs}
        keyExtractor={(item, index) =>
          item.song_id?.toString() || `song-${index}`
        }
        renderItem={({ item }) => {
          const songId = item.song_id?.toString() || item.song_name || "";
          const isLiked = likedSongs.has(songId);

          return (
            <SongItem
              item={item}
              isLiked={isLiked}
              onLikedChange={handleLikedChange}
              onError={handleError}
              onAddToPlaylist={(song) => {
                console.log("Add to playlist:", song.song_name);
                // Your playlist logic here
              }}
            />
          );
        }}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 16,
  },
  error: {
    color: "#FF4444",
    marginBottom: 8,
    textAlign: "center",
  },
  separator: {
    height: 1,
    backgroundColor: "#E0E0E0",
    marginVertical: 8,
  },
});

// Usage examples:

// 1. Simple usage with search results
// <SimpleSongList songs={searchResults} title="Search Results" />

// 2. Simple usage with playlist songs
// <SimpleSongList songs={playlistSongs} title="My Playlist" />

// 3. Simple usage with recently played
// <SimpleSongList songs={recentlyPlayed} title="Recently Played" />

// 4. Even simpler - just a single song
// <SongItem item={singleSong} isLiked={false} />
