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
      <TouchableOpacity
        style={styles.closeButton}
        onPress={onClose}
        activeOpacity={0.7}
      >
        <ThemedText style={styles.closeButtonText}>Close</ThemedText>
      </TouchableOpacity>
      <ThemedText style={styles.title}>{title}</ThemedText>
      <View style={styles.placeholder} />
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Medium",
  },
  title: {
    fontSize: 20,
    fontFamily: "Inter_18pt-SemiBold",
    color: "#cccccc",
  },
  placeholder: {
    width: 50,
  },
});
