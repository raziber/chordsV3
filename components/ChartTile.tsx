/**
 * Home screen chart tile component with slanted cover image
 * Author: Razi Berg
 */
import React from 'react';
import { Image, StyleSheet, TouchableOpacity } from 'react-native';
import { router } from "expo-router";

import { ThemedText } from '@/components/ThemedText';
import {
  CHART_TILE_BORDER_RADIUS,
  CHART_TILE_IMAGE_BORDER_RADIUS,
  CHART_TILE_TITLE_SIZE,
  CHART_TILE_GAP,
  CHART_TILE_WIDTH,
  CHART_TILE_HEIGHT,
} from '@/constants/homeScreenConstants';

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
    width: CHART_TILE_WIDTH,
    height: CHART_TILE_HEIGHT,
    borderRadius: CHART_TILE_BORDER_RADIUS,
    overflow: 'hidden',
    padding: CHART_TILE_GAP * 1.5,
    justifyContent: 'flex-start',
  },
  title: {
    fontSize: CHART_TILE_TITLE_SIZE,
    fontFamily: 'Inter_18pt-Bold',
    color: '#FFFFFF',
  },
  cover: {
    position: 'absolute',
    left: '55%',
    top: '10%',
    width: '70%',
    height: '120%',
    transform: [{ rotate: '30deg' }],
    borderRadius: CHART_TILE_IMAGE_BORDER_RADIUS,
  },
});
