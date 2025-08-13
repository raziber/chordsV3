/**
 * Metadata section component for SongDetailModal
 * Author: Razi Berg
 */

import React from "react";
import { View, StyleSheet, Image } from "react-native";
import { ThemedText } from "@/components/ThemedText";
import { Song } from "@/types/song";
import {
  COLORS,
  PILL_MARGIN_HORIZONTAL,
} from "@/constants/songModalHeaderConstants";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface SongMetadataProps {
  song: Song;
}

export const SongMetadata: React.FC<SongMetadataProps> = ({ song }) => {
  const { metadata } = song;
  const { accentColor } = useAccentColor();

  const details = [
    metadata.capo !== undefined
      ? {
          icon: require("@/assets/images/icons/capo_2.png"),
          label: "Capo",
          value: String(metadata.capo),
        }
      : null,
    metadata.tuning &&
    (metadata.tuning.name || metadata.tuning.value)?.toLowerCase() !==
      "standard"
      ? {
          icon: require("@/assets/images/icons/tuning_1.png"),
          label: "Tuning",
          value: metadata.tuning.name || metadata.tuning.value,
        }
      : null,
  ].filter(Boolean) as {
    icon: any;
    label: string;
    value: string;
  }[];

  // Don't render anything if there are no details to show
  if (details.length === 0) {
    return null;
  }

  return (
    <View style={styles.metadataContainer}>
      <View style={styles.metadataDetails}>
        {details.map((item) => (
          <View key={item.label} style={styles.metadataItem}>
            <Image
              source={item.icon}
              style={[styles.metadataIcon, { tintColor: accentColor }]}
              resizeMode="contain"
            />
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
    marginBottom: 8,
    borderWidth: 0,
    borderColor: COLORS.metadataInfoBackground,
    paddingHorizontal: PILL_MARGIN_HORIZONTAL,
  },
  metadataDetails: {
    backgroundColor: COLORS.metadataInfoBackground,
    borderRadius: 50,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 0,
    borderColor: "#ffffff",
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 0,
    gap: 24,
  },
  metadataItem: {
    flexDirection: "row",
    alignItems: "center",
  },
  metadataIcon: {
    width: 27,
    height: 27,
    marginRight: 6,
  },
  metadataLabel: {
    fontSize: 18,
    color: "#fff",
    fontFamily: "Inter_18pt-SemiBold",
    marginRight: 8,
  },
  metadataValue: {
    fontSize: 18,
    color: "#fff",
    fontFamily: "Inter_18pt-Regular",
  },
});
