/**
 * Pre-intro section component for SongDetailModal
 * Author: Razi Berg
 */

import React, { useCallback, useState } from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";
import {
  COLORS,
  PILL_MARGIN_HORIZONTAL,
} from "@/constants/songModalHeaderConstants";

interface PreIntroSectionProps {
  preIntro: string;
}

export const PreIntroSection: React.FC<PreIntroSectionProps> = ({
  preIntro,
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  return (
    <View style={[styles.section]}>
      <TouchableOpacity
        onPressIn={handleToggle}
        style={[
          styles.header,
          isExpanded ? styles.headerExpanded : styles.headerCollapsed,
        ]}
        activeOpacity={0.7}
      >
        <ThemedText style={styles.sectionName}>More Info</ThemedText>
      </TouchableOpacity>
      {isExpanded && (
        <View style={styles.infoContainer}>
          <ThemedText style={styles.preIntroText}>{preIntro}</ThemedText>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
    paddingHorizontal: PILL_MARGIN_HORIZONTAL,
    alignSelf: "stretch",
  },
  sectionName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    color: "#fff",
  },
  header: {
    alignItems: "center",
    backgroundColor: COLORS.metadataInfoBackground,
  },
  headerCollapsed: {
    borderRadius: 18,
    paddingVertical: 2,
  },
  headerExpanded: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    paddingVertical: 2,
  },
  infoContainer: {
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    backgroundColor: COLORS.metadataInfoBackground,
  },
  preIntroText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
    color: "#fff",
  },
});
