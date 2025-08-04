/**
 * Screen displaying chart tracks with covers
 * Author: Razi Berg
 */
import React, { useCallback, useEffect, useState } from "react";
import {
  StyleSheet,
  View,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

import { ThemedView } from "@/components/ThemedView";
import { ThemedText } from "@/components/ThemedText";
import { SongItem } from "@/components/SongItem";
import { useThemeColor } from "@/hooks/useThemeColor";
import DatabaseService from "@/services/databaseService";
import chartService, { ChartTrack } from "@/services/chartService";
import { transformSongDataToUGResults } from "@/services/songTransformationService";
import { useAuth } from "@/contexts/AuthContext";
import { TabResult, SearchResult } from "@/types/search";

export default function ChartPlaylistScreen() {
  const { chartName, tag } = useLocalSearchParams<{ chartName: string; tag?: string }>();

  const { user } = useAuth();

  const [songs, setSongs] = useState<TabResult[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [likedSongIds, setLikedSongIds] = useState<Set<string>>(new Set());

  const backgroundColor = useThemeColor({}, "background");
  const accentColor = useThemeColor({}, "tint");

  const convertSearchResultToTabResult = useCallback(
    (result: SearchResult, coverUrl?: string): TabResult => ({
      id: result.id,
      song_id: result.song_id,
      song_name: result.song_name,
      artist_name: result.artist_name,
      type: result.type,
      tab_url: result.tab_url,
      votes: result.votes,
      rating: undefined,
      difficulty: undefined,
      album_cover: coverUrl
        ? { has_album_cover: true, web_album_cover: coverUrl }
        : undefined,
      artist_cover: undefined,
    }),
    []
  );

  const fetchChart = useCallback(async () => {
    setIsLoading(true);
    try {
      setError(null);
      let tracks: ChartTrack[] = [];
      if (tag) {
        tracks = await chartService.getLastfmTagTopTracks(tag, 50);
      } else {
        tracks = await chartService.getLastfmTopTracks(50);
      }

      const results: TabResult[] = [];
      for (const track of tracks) {
        try {
          const ug = await transformSongDataToUGResults(
            track.title,
            track.artist,
            1
          );
          if (ug.length > 0) {
            results.push(convertSearchResultToTabResult(ug[0], track.cover));
          }
        } catch (err) {
          console.warn("Failed to transform", track, err);
        }
      }
      setSongs(results);
      if (user?.id) {
        const likedIds = await DatabaseService.getLikedSongIds(user.id);
        setLikedSongIds(likedIds);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load chart");
    } finally {
      setIsLoading(false);
    }
  }, [user?.id, tag, convertSearchResultToTabResult]);

  useEffect(() => {
    fetchChart();
  }, [fetchChart]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchChart();
    setIsRefreshing(false);
  }, [fetchChart]);

  const handleLikedChange = useCallback((song: TabResult, isLiked: boolean) => {
    const songId = DatabaseService.generateSongId(song);
    if (isLiked) {
      setLikedSongIds((prev) => new Set(prev).add(songId));
    } else {
      setLikedSongIds((prev) => {
        const ns = new Set(prev);
        ns.delete(songId);
        return ns;
      });
    }
  }, []);

  const handleError = useCallback((msg: string) => {
    setError(msg);
    setTimeout(() => setError(null), 3000);
  }, []);

  const handleBack = useCallback(() => {
    router.back();
  }, []);

  const renderSongItem = ({ item }: { item: TabResult }) => {
    const songId = DatabaseService.generateSongId(item);
    const isLiked = likedSongIds.has(songId);
    return (
      <SongItem
        item={item}
        isLiked={isLiked}
        onLikedChange={handleLikedChange}
        onError={handleError}
        onAddToPlaylist={() => {}}
      />
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.titleRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={handleBack}
          activeOpacity={0.7}
        >
          <Ionicons name="chevron-back" size={28} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.titleContainer}>
          <ThemedText style={styles.playlistTitle} numberOfLines={2}>
            {chartName}
          </ThemedText>
          <ThemedText style={styles.songCount}>
            {songs.length} {songs.length === 1 ? "song" : "songs"}
          </ThemedText>
        </View>
      </View>
    </View>
  );

  const renderEmptyState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons name="musical-notes-outline" size={64} color="#666" />
      <ThemedText style={styles.emptyText}>No songs found</ThemedText>
    </ThemedView>
  );

  const renderLoadingState = () => (
    <ThemedView style={styles.centerContent}>
      <ActivityIndicator size="large" color={accentColor} />
      <ThemedText style={styles.loadingText}>Loading chart...</ThemedText>
    </ThemedView>
  );

  const renderErrorState = () => (
    <ThemedView style={styles.centerContent}>
      <Ionicons name="alert-circle-outline" size={64} color="#FF4444" />
      <ThemedText style={styles.errorText}>{error}</ThemedText>
    </ThemedView>
  );

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        {renderHeader()}
        {renderLoadingState()}
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor }]}>
        {renderHeader()}
        {renderErrorState()}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor }]}>
      <ThemedView style={styles.content}>
        <FlatList
          data={songs}
          renderItem={renderSongItem}
          keyExtractor={(item, index) =>
            String(item.song_id || item.id || `song-${index}`)
          }
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmptyState}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor={accentColor}
              colors={[accentColor]}
            />
          }
          showsVerticalScrollIndicator={true}
          contentContainerStyle={
            songs.length === 0 ? styles.emptyContainer : undefined
          }
        />
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flex: 1 },
  headerContainer: { padding: 16, paddingBottom: 8 },
  titleRow: { flexDirection: "row", alignItems: "flex-start" },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },
  titleContainer: { flex: 1, paddingTop: 8 },
  playlistTitle: {
    fontSize: 28,
    fontFamily: "Inter_18pt-Bold",
    color: "#FFFFFF",
    lineHeight: 34,
    marginBottom: 4,
  },
  songCount: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#999",
    lineHeight: 20,
  },
  centerContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  emptyContainer: { flexGrow: 1 },
  emptyText: {
    fontSize: 18,
    textAlign: "center",
    color: "#999",
    fontFamily: "Inter_18pt-SemiBold",
    marginTop: 16,
    marginBottom: 8,
  },
  loadingText: {
    fontSize: 16,
    marginTop: 12,
    color: "#999",
    fontFamily: "Inter_18pt-Regular",
  },
  errorText: {
    fontSize: 16,
    textAlign: "center",
    color: "#FF4444",
    fontFamily: "Inter_18pt-Regular",
    marginTop: 16,
  },
});
