/**
 * Pre-intro section component for SongDetailModal
 * Author: Razi Berg
 */

import React, { useCallback, useState } from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from '@/components/ThemedText';

interface PreIntroSectionProps {
  preIntro: string;
}

export const PreIntroSection: React.FC<PreIntroSectionProps> = ({ preIntro }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const handleToggle = useCallback(() => {
    setIsExpanded((prev) => !prev);
  }, []);

  return (
    <View style={styles.section}>
      <TouchableOpacity
        onPressIn={handleToggle}
        style={styles.header}
        activeOpacity={0.7}
      >
        <Ionicons
          name={isExpanded ? 'chevron-down' : 'chevron-forward'}
          size={20}
          color="#fff"
          style={styles.chevron}
        />
        <ThemedText style={styles.sectionName}>Pre-Intro</ThemedText>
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
    borderBottomColor: "#f0f0f0",
    paddingBottom: 12,
  },
  sectionName: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    color: "#fff",
    marginLeft: 6,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3e3e3e",
    padding: 8,
    marginHorizontal: 8,
    borderRadius: 4,
    marginBottom: 12,
  },
  chevron: {
    marginRight: 4,
  },
  preIntroText: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Regular",
  },
});
