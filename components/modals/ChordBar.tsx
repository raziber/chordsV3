/**
 * Chord bar component for displaying chord-only lines
 * Author: Razi Berg
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';
import { Line } from '@/types/song';
import {
  CHORD_FONT_SIZE,
  CHORD_PILL_HEIGHT,
  CHORD_PILL_MIN_WIDTH,
} from '@/constants/songDetailConstants';

interface ChordBarProps {
  line: Line;
  onChordPress: (chordName: string) => void;
}

export const ChordBar: React.FC<ChordBarProps> = ({ line, onChordPress }) => {
  return (
    <View style={styles.chordBar}>
      {line.chords.map((chord, chordIndex) => (
        <TouchableOpacity
          key={`chord-${chordIndex}`}
          style={styles.chordPill}
          activeOpacity={0.7}
          onPress={() => onChordPress(chord.chord)}
        >
          <ThemedText style={styles.chordText}>{chord.chord}</ThemedText>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  chordBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chordPill: {
    backgroundColor: '#0066cc',
    paddingHorizontal: 6,
    marginBottom: 6,
    marginTop: 0,
    borderRadius: 8,
    height: CHORD_PILL_HEIGHT,
    justifyContent: 'center',
    minWidth: CHORD_PILL_MIN_WIDTH,
    alignItems: 'center',
  },
  chordText: {
    color: '#fff',
    fontSize: CHORD_FONT_SIZE,
    fontFamily: 'Inter_18pt-Bold',
  },
});
