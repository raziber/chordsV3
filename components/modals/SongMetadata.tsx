/**
 * Metadata section component for SongDetailModal
 * Author: Razi Berg
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Song } from "@/types/song";

interface SongMetadataProps {
  song: Song;
}

export const SongMetadata: React.FC<SongMetadataProps> = ({ song }) => {
  const { metadata } = song;

  return (
    <View style={styles.metadataContainer}>
      <ThemedText style={styles.artist}>{metadata.artist}</ThemedText>

      <View style={styles.metadataDetails}>
        {metadata.type && (
          <View style={styles.metadataItem}>
            <ThemedText style={styles.metadataLabel}>Type:</ThemedText>
            <ThemedText style={styles.metadataValue}>
              {metadata.type}
            </ThemedText>
          </View>
        )}

        {metadata.capo !== undefined && (
          <View style={styles.metadataItem}>
            <ThemedText style={styles.metadataLabel}>Capo:</ThemedText>
            <ThemedText style={styles.metadataValue}>
              {metadata.capo}
            </ThemedText>
          </View>
        )}

        {metadata.tuning && (
          <View style={styles.metadataItem}>
            <ThemedText style={styles.metadataLabel}>Tuning:</ThemedText>
            <ThemedText style={styles.metadataValue}>
              {metadata.tuning.name || metadata.tuning.value}
            </ThemedText>
          </View>
        )}

        {metadata.key && (
          <View style={styles.metadataItem}>
            <ThemedText style={styles.metadataLabel}>Key:</ThemedText>
            <ThemedText style={styles.metadataValue}>{metadata.key}</ThemedText>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  metadataContainer: {
    marginBottom: 20,
    paddingHorizontal: 8,
  },
  artist: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Medium",
    marginBottom: 8,
  },
  metadataDetails: {
    backgroundColor: "#3e3e3e",
    borderRadius: 8,
    padding: 12,
  },
  metadataItem: {
    flexDirection: "row",
    marginVertical: 4,
  },
  metadataLabel: {
    fontSize: 14,
    fontFamily: "Inter_18pt-SemiBold",
    marginRight: 8,
  },
  metadataValue: {
    fontSize: 14,
    fontFamily: "Inter_18pt-Regular",
  },
});
