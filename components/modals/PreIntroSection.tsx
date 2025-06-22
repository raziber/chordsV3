/**
 * Pre-intro section component for SongDetailModal
 * Author: Razi Berg
 */

import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { ThemedText } from '@/components/ThemedText';

interface PreIntroSectionProps {
  preIntro: string;
  isExpanded: boolean;
  onToggle: () => void;
}

export const PreIntroSection: React.FC<PreIntroSectionProps> = ({
  preIntro,
  isExpanded,
  onToggle,
}) => {
  return (
    <View style={styles.section}>
      <TouchableOpacity
        onPress={onToggle}
        style={styles.expandButton}
        activeOpacity={0.7}
      >
        <ThemedText style={styles.sectionName}>
          {isExpanded ? 'Hide Pre-Intro' : 'Show Pre-Intro'}
        </ThemedText>
      </TouchableOpacity>
      {isExpanded && (
        <ThemedText style={styles.preIntroText}>{preIntro}</ThemedText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
    paddingBottom: 12,
  },
  sectionName: {
    fontSize: 16,
    fontFamily: 'Inter_18pt-Bold',
    backgroundColor: '#3e3e3e',
    padding: 8,
    marginHorizontal: 8,
    borderRadius: 4,
    marginBottom: 20,
    color: '#fff',
  },
  expandButton: {
    // Style for the expand button if needed
  },
  preIntroText: {
    fontSize: 16,
    fontFamily: 'Inter_18pt-Regular',
  },
});
