/**
 * AccentColorControls - Reusable component for selecting accent color
 * Author: Razi Berg
 */

// ======================= Imports =======================
import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';

// ======================= Types =======================
interface AccentColorControlsProps {
  accentColor: string;
  setAccentColor: (color: string) => void;
}

// ======================= Constants =======================
const ACCENT_OPTIONS = ['#ff4081', '#3b82f6', '#22c55e', '#f59e0b', '#a855f7'];
const OPTION_SIZE = 32;
const OPTION_BORDER_WIDTH = 2;

// ======================= Component =======================
export const AccentColorControls: React.FC<AccentColorControlsProps> = ({
  accentColor,
  setAccentColor,
}) => {
  return (
    <View style={styles.container}>
      {ACCENT_OPTIONS.map((color) => (
        <TouchableOpacity
          key={color}
          style={[
            styles.option,
            {
              backgroundColor: color,
              borderColor: accentColor === color ? '#ffffff' : 'transparent',
            },
          ]}
          onPress={() => setAccentColor(color)}
        />
      ))}
    </View>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  option: {
    width: OPTION_SIZE,
    height: OPTION_SIZE,
    borderRadius: OPTION_SIZE / 2,
    borderWidth: OPTION_BORDER_WIDTH,
  },
});
