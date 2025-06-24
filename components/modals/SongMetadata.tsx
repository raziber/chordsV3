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

  const details = [
    metadata.type ? { label: 'Type', value: metadata.type } : null,
    metadata.capo !== undefined
      ? { label: 'Capo', value: String(metadata.capo) }
      : null,
    metadata.tuning
      ? {
          label: 'Tuning',
          value: metadata.tuning.name || metadata.tuning.value,
        }
      : null,
    metadata.key ? { label: 'Key', value: metadata.key } : null,
  ].filter(Boolean) as { label: string; value: string }[];

  return (
    <View style={styles.metadataContainer}>
      <ThemedText style={styles.artist}>{metadata.artist}</ThemedText>

      <View style={styles.metadataDetails}>
        {details.map((item) => (
          <View key={item.label} style={styles.metadataItem}>
            <ThemedText style={styles.metadataLabel}>{item.label}:</ThemedText>
            <ThemedText style={styles.metadataValue}>{item.value}</ThemedText>
          </View>
        ))}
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
    paddingVertical: 8,
    paddingHorizontal: 12,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 12,
    marginBottom: 4,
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
