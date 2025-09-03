/**
 * Header component for SongDetailModal
 * Author: Razi Berg
 */

import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { ThemedText } from "@/components/ThemedText";

interface SongDetailHeaderProps {
  title: string;
  onClose: () => void;
}

export const SongDetailHeader: React.FC<SongDetailHeaderProps> = ({
  title,
  onClose,
}) => {
  return (
    <View style={styles.header}>
      <ThemedText style={styles.title}>{title}</ThemedText>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    position: "relative",
    alignItems: "center",
    borderWidth: 0,
    borderColor: "#444",
    paddingVertical: 0,
    paddingHorizontal: 0,
    marginBottom: 16,
    marginTop: 12,
  },
  title: {
    fontSize: 30,
    fontFamily: "Inter_18pt-Bold",
    color: "#fff",
    height: 30,
  },
});
