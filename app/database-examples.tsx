/**
 * Example page demonstrating how to use DatabaseService from any component
 *
 * This shows all the common database operations you can perform
 * with simple function calls.
 */

import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, ScrollView, Alert } from "react-native";
import DatabaseService from "@/services/databaseService";
import type { Playlist, PlaylistSong, User } from "@/services/databaseService";
import { useAuth } from "@/contexts/AuthContext";

export default function DatabaseExamplePage() {
  const { user } = useAuth();
  const [userStats, setUserStats] = useState<any>(null);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [likedSongs, setLikedSongs] = useState<PlaylistSong[]>([]);
  const [recentlyPlayed, setRecentlyPlayed] = useState<any[]>([]);
  const [searchHistory, setSearchHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // Load all user data
  const loadUserData = async () => {
    if (!user?.id) return;

    setLoading(true);
    try {
      // Load everything in parallel for better performance
      const [stats, userPlaylists, liked, recent, history] = await Promise.all([
        DatabaseService.getUserStats(user.id),
        DatabaseService.getUserPlaylists(user.id),
        DatabaseService.getLikedSongs(user.id),
        DatabaseService.getRecentlyPlayed(user.id, 5),
        DatabaseService.getSearchHistory(user.id, 5),
      ]);

      setUserStats(stats);
      setPlaylists(userPlaylists);
      setLikedSongs(liked);
      setRecentlyPlayed(recent);
      setSearchHistory(history);
    } catch (error) {
      console.error("Error loading user data:", error);
      Alert.alert("Error", "Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  // Load data when component mounts or user changes
  useEffect(() => {
    loadUserData();
  }, [user?.id]);

  // Example: Create a new playlist
  const createExamplePlaylist = async () => {
    if (!user?.id) {
      Alert.alert("Error", "Please sign in first");
      return;
    }

    try {
      const playlistId = await DatabaseService.createPlaylist(
        user.id,
        `My Playlist ${Date.now()}`
      );

      if (playlistId) {
        Alert.alert("Success", "Playlist created!");
        loadUserData(); // Refresh data
      }
    } catch (error) {
      Alert.alert("Error", "Failed to create playlist");
    }
  };

  // Example: Add a sample song to liked songs
  const addSampleSong = async () => {
    if (!user?.id) {
      Alert.alert("Error", "Please sign in first");
      return;
    }

    // Sample song data
    const sampleSong = {
      song_id: `sample_${Date.now()}`,
      song_name: "Stairway to Heaven",
      artist_name: "Led Zeppelin",
      tab_url: "https://example.com/tab",
      votes: 1500,
    };

    try {
      const success = await DatabaseService.addToLikedSongs(
        user.id,
        sampleSong
      );
      if (success) {
        Alert.alert("Success", "Song added to liked songs!");
        loadUserData(); // Refresh data
      } else {
        Alert.alert("Info", "Song was already in liked songs");
      }
    } catch (error) {
      Alert.alert("Error", "Failed to add song");
    }
  };

  // Example: Add sample search to history
  const addSampleSearch = async () => {
    if (!user?.id) {
      Alert.alert("Error", "Please sign in first");
      return;
    }

    try {
      await DatabaseService.addSearchHistory(
        user.id,
        "led zeppelin songs",
        25 // number of results
      );
      Alert.alert("Success", "Search added to history!");
      loadUserData(); // Refresh data
    } catch (error) {
      Alert.alert("Error", "Failed to add search");
    }
  };

  // Example: Clear search history
  const clearSearchHistory = async () => {
    if (!user?.id) {
      Alert.alert("Error", "Please sign in first");
      return;
    }

    try {
      const success = await DatabaseService.clearSearchHistory(user.id);
      if (success) {
        Alert.alert("Success", "Search history cleared!");
        loadUserData(); // Refresh data
      }
    } catch (error) {
      Alert.alert("Error", "Failed to clear search history");
    }
  };

  if (!user) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Text style={{ fontSize: 18, textAlign: "center" }}>
          Please sign in to see database examples
        </Text>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1, padding: 16 }}>
      <Text style={{ fontSize: 24, fontWeight: "bold", marginBottom: 20 }}>
        DatabaseService Examples
      </Text>

      {/* User Stats Section */}
      <View
        style={{
          marginBottom: 20,
          padding: 16,
          backgroundColor: "#f5f5f5",
          borderRadius: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          📊 User Statistics
        </Text>
        {userStats ? (
          <>
            <Text>Total Playlists: {userStats.totalPlaylists}</Text>
            <Text>Total Liked Songs: {userStats.totalLikedSongs}</Text>
            <Text>Recently Played: {userStats.totalRecentlyPlayed}</Text>
            <Text>Total Searches: {userStats.totalSearches}</Text>
          </>
        ) : (
          <Text>Loading stats...</Text>
        )}
      </View>

      {/* Action Buttons */}
      <View style={{ marginBottom: 20 }}>
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          🎯 Quick Actions
        </Text>

        <TouchableOpacity
          style={{
            backgroundColor: "#007AFF",
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
          }}
          onPress={createExamplePlaylist}
        >
          <Text
            style={{ color: "white", textAlign: "center", fontWeight: "bold" }}
          >
            Create New Playlist
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#34C759",
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
          }}
          onPress={addSampleSong}
        >
          <Text
            style={{ color: "white", textAlign: "center", fontWeight: "bold" }}
          >
            Add Sample Song to Liked
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#FF9500",
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
          }}
          onPress={addSampleSearch}
        >
          <Text
            style={{ color: "white", textAlign: "center", fontWeight: "bold" }}
          >
            Add Sample Search
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: "#FF3B30",
            padding: 12,
            borderRadius: 8,
            marginBottom: 8,
          }}
          onPress={clearSearchHistory}
        >
          <Text
            style={{ color: "white", textAlign: "center", fontWeight: "bold" }}
          >
            Clear Search History
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ backgroundColor: "#8E8E93", padding: 12, borderRadius: 8 }}
          onPress={loadUserData}
          disabled={loading}
        >
          <Text
            style={{ color: "white", textAlign: "center", fontWeight: "bold" }}
          >
            {loading ? "Refreshing..." : "Refresh All Data"}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Playlists Section */}
      <View
        style={{
          marginBottom: 20,
          padding: 16,
          backgroundColor: "#f5f5f5",
          borderRadius: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          🎵 Your Playlists ({playlists.length})
        </Text>
        {playlists.map((playlist) => (
          <View
            key={playlist.id}
            style={{
              marginBottom: 8,
              padding: 8,
              backgroundColor: "white",
              borderRadius: 4,
            }}
          >
            <Text style={{ fontWeight: "bold" }}>{playlist.name}</Text>
            <Text style={{ color: "#666" }}>
              {playlist.songs.length} songs •{" "}
              {playlist.isDefault ? "Default" : "Custom"}
            </Text>
          </View>
        ))}
      </View>

      {/* Liked Songs Section */}
      <View
        style={{
          marginBottom: 20,
          padding: 16,
          backgroundColor: "#f5f5f5",
          borderRadius: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          ❤️ Recent Liked Songs ({likedSongs.length})
        </Text>
        {likedSongs.slice(0, 5).map((song, index) => (
          <View
            key={song.id}
            style={{
              marginBottom: 8,
              padding: 8,
              backgroundColor: "white",
              borderRadius: 4,
            }}
          >
            <Text style={{ fontWeight: "bold" }}>{song.song_name}</Text>
            <Text style={{ color: "#666" }}>by {song.artist_name}</Text>
          </View>
        ))}
      </View>

      {/* Recently Played Section */}
      <View
        style={{
          marginBottom: 20,
          padding: 16,
          backgroundColor: "#f5f5f5",
          borderRadius: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          🕒 Recently Played ({recentlyPlayed.length})
        </Text>
        {recentlyPlayed.map((song, index) => (
          <View
            key={`${song.songId}-${index}`}
            style={{
              marginBottom: 8,
              padding: 8,
              backgroundColor: "white",
              borderRadius: 4,
            }}
          >
            <Text style={{ fontWeight: "bold" }}>{song.song_name}</Text>
            <Text style={{ color: "#666" }}>
              by {song.artist_name} • Played {song.playCount} time(s)
            </Text>
          </View>
        ))}
      </View>

      {/* Search History Section */}
      <View
        style={{
          marginBottom: 20,
          padding: 16,
          backgroundColor: "#f5f5f5",
          borderRadius: 8,
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 10 }}>
          🔍 Recent Searches ({searchHistory.length})
        </Text>
        {searchHistory.map((search, index) => (
          <View
            key={`${search.id}-${index}`}
            style={{
              marginBottom: 8,
              padding: 8,
              backgroundColor: "white",
              borderRadius: 4,
            }}
          >
            <Text style={{ fontWeight: "bold" }}>"{search.query}"</Text>
            <Text style={{ color: "#666" }}>
              {search.resultCount} results •{" "}
              {new Date(search.timestamp).toLocaleDateString()}
            </Text>
          </View>
        ))}
      </View>

      {/* Code Example */}
      <View
        style={{
          marginBottom: 40,
          padding: 16,
          backgroundColor: "#1a1a1a",
          borderRadius: 8,
        }}
      >
        <Text
          style={{
            fontSize: 18,
            fontWeight: "bold",
            marginBottom: 10,
            color: "white",
          }}
        >
          💻 How to use DatabaseService
        </Text>
        <Text
          style={{ fontFamily: "monospace", color: "#00ff00", fontSize: 12 }}
        >
          {`import DatabaseService from '@/services/databaseService';

// Get user stats
const stats = await DatabaseService.getUserStats(userId);

// Add song to liked songs
const success = await DatabaseService.addToLikedSongs(userId, song);

// Create playlist
const playlistId = await DatabaseService.createPlaylist(userId, "My Playlist");

// Get all playlists
const playlists = await DatabaseService.getUserPlaylists(userId);

// Add search to history
await DatabaseService.addSearchHistory(userId, "query", resultCount);

// Add to recently played
await DatabaseService.addRecentlyPlayed(userId, songData);

// That's it! Simple function calls for all database operations! 🎉`}
        </Text>
      </View>
    </ScrollView>
  );
}

// Example of using DatabaseService in a custom hook
export function useUserData(userId: string | null) {
  const [data, setData] = useState<{
    playlists: Playlist[];
    likedSongs: PlaylistSong[];
    stats: any;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    if (!userId) {
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [playlists, likedSongs, stats] = await Promise.all([
        DatabaseService.getUserPlaylists(userId),
        DatabaseService.getLikedSongs(userId),
        DatabaseService.getUserStats(userId),
      ]);

      setData({ playlists, likedSongs, stats });
    } catch (err) {
      setError("Failed to load user data");
      console.error("Error loading user data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  return { data, loading, error, reload: loadData };
}
