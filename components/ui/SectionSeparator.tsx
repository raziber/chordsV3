/**
 * Section separator component with decorative lines on either side of the title
 * Author: Razi Berg
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";
import { useAccentColor } from "@/contexts/AccentColorContext";
import { hexToRgba } from "@/utils/hexToRgba";

// ======================= Types =======================
interface SectionSeparatorProps {
  title: string;
}

// ======================= Component =======================
export const SectionSeparator: React.FC<SectionSeparatorProps> = ({
  title,
}) => {
  // ======================= Hooks =======================
  const { accentColor } = useAccentColor();

  // ======================= Render =======================
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          hexToRgba(accentColor, 0), // fully transparent
          hexToRgba(accentColor, 1), // fully opaque
        ]}
        style={styles.gradientLine}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      {/* ======================= Title Container ======================= */}
      <View style={styles.titleContainer}>
        <View style={styles.pill}>
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
      </View>

      <LinearGradient
        colors={[
          hexToRgba(accentColor, 1), // fully opaque
          hexToRgba(accentColor, 0), // fully transparent
        ]}
        style={styles.gradientLine}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />
    </View>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  gradientLine: {
    height: 2,
    flex: 1,
  },
  titleContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 0,
  },
  pill: {
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 0,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    color: "#ffffff",
    textAlign: "center",
  },
});
