/**
 * Section separator component with decorative lines on either side of the title
 * Author: Razi Berg
 */

import React from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { ThemedText } from "@/components/ThemedText";

// ======================= Types =======================
interface SectionSeparatorProps {
  title: string;
}

// ======================= Constants =======================
const SEPARATOR_COLOR = "255,64,129"; // #ff4081

// ======================= Component =======================
export const SectionSeparator: React.FC<SectionSeparatorProps> = ({
  title,
}) => {
  // ======================= Render =======================
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          `rgba(${SEPARATOR_COLOR},0)`, // fully transparent
          `rgba(${SEPARATOR_COLOR},1)`, // fully opaque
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
          `rgba(${SEPARATOR_COLOR},1)`, // fully opaque
          `rgba(${SEPARATOR_COLOR},0)`, // fully transparent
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
    marginVertical: 20,
    marginHorizontal: 16,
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
