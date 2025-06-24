/**
 * Home screen chart tile component with slanted cover image
 * Author: Razi Berg
 */
import React from "react";
import { Image, StyleSheet, TouchableOpacity } from "react-native";
import { router } from "expo-router";

import { ThemedText } from "@/components/ThemedText";

interface ChartTileProps {
  title: string;
  tag?: string;
  color: string;
  image: any;
}

export const ChartTile: React.FC<ChartTileProps> = ({
  title,
  tag,
  color,
  image,
}) => {
  const handlePress = () => {
    router.push({
      pathname: "/chart-playlist",
      params: { chartName: title, tag },
    });
  };

  return (
    <TouchableOpacity
      onPress={handlePress}
      activeOpacity={0.8}
      style={[styles.tile, { backgroundColor: color }]}
    >
      <ThemedText style={styles.title}>{title}</ThemedText>
      <Image source={image} style={styles.cover} resizeMode="cover" />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  tile: {
    width: "48%",
    aspectRatio: 16 / 9,
    borderRadius: 12,
    overflow: "hidden",
    padding: 12,
    justifyContent: "flex-start",
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_18pt-Bold",
    color: "#FFFFFF",
  },
  cover: {
    position: "absolute",
    left: "55%",
    top: "10%",
    width: "70%",
    height: "120%",
    transform: [{ rotate: "30deg" }],
    borderRadius: 8,
  },
});
