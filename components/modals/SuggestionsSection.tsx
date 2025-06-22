/**
 * Suggestions section component for SongDetailModal
 * Author: Razi Berg
 */

import React, { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Song } from "@/types/song";
import { lastfmService } from "@/services/lastfmService";
import { SimilarTrack } from "@/types/lastfm.types";

interface SuggestionsSectionProps {
  song: Song;
}

export const SuggestionsSection: React.FC<SuggestionsSectionProps> = ({
  song,
}) => {
  const [similarSongs, setSimilarSongs] = useState<SimilarTrack[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const fetchSimilarSongs = async () => {
      if (!song.metadata.title || !song.metadata.artist) {
        console.log("❌ SuggestionsSection: Missing title or artist data");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        console.log(
          `🎵 Fetching similar songs for: "${song.metadata.title}" by ${song.metadata.artist}`
        );

        // Log API key status for debugging
        const apiKey = process.env.EXPO_PUBLIC_LASTFM_API_KEY;
        console.log(
          `🔑 API Key status: ${apiKey ? "Present" : "Missing"} (length: ${
            apiKey?.length || 0
          })`
        );

        const tracks = await lastfmService.findSimilarSongs(
          song.metadata.title,
          song.metadata.artist,
          10 // Limit to 10 results
        );

        setSimilarSongs(tracks);
        console.log(`✅ Found ${tracks.length} similar songs:`);
        tracks.forEach((track, index) => {
          console.log(
            `  ${index + 1}. "${track.name}" by ${track.artist} (Match: ${
              track.match
            })`
          );
        });
      } catch (err) {
        let errorMsg = "Unknown error occurred";
        let errorDetails = "";

        if (err instanceof Error) {
          errorMsg = err.message;
          // Try to extract more details from the error
          if (err.message.includes("HTTP")) {
            errorDetails = " (Check API key and network connection)";
          } else if (err.message.includes("API request failed")) {
            errorDetails = " (Last.fm API issue - try again later)";
          }
        }

        const fullErrorMsg = errorMsg + errorDetails;
        setError(fullErrorMsg);
        console.log(
          `❌ Exception while fetching similar songs: ${fullErrorMsg}`
        );
        console.log(`🔍 Full error object:`, err);
      } finally {
        setLoading(false);
      }
    };

    fetchSimilarSongs();
  }, [song.metadata.title, song.metadata.artist]);

  const getDisplayText = () => {
    if (loading) {
      return `Loading similar songs for "${song.metadata.title}"...`;
    }

    if (error) {
      return `Error: ${error}`;
    }
    if (similarSongs.length === 0) {
      return `No similar songs found for "${song.metadata.title}" by ${song.metadata.artist}. This song might not be in Last.fm's database.`;
    }

    return `Found ${similarSongs.length} similar songs (check console for details)`;
  };

  return (
    <View style={styles.suggestionsSection}>
      <ThemedText style={styles.suggestionsSectionTitle}>
        What to play next
      </ThemedText>
      <View style={styles.suggestionsContainer}>
        <ThemedText style={styles.suggestionsPlaceholder}>
          {getDisplayText()}
        </ThemedText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  suggestionsSection: {
    marginTop: 24,
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  suggestionsSectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    marginBottom: 16,
    color: "#00eeFF",
  },
  suggestionsContainer: {
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    padding: 16,
    minHeight: 100,
  },
  suggestionsPlaceholder: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Italic",
    color: "#666",
    textAlign: "center",
  },
});
