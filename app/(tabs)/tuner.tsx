// Screen for tuning instruments
// Author: Razi Berg

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import TunerDial from '@/components/TunerDial';
import useTuner from '@/hooks/useTuner';

// ================== Component ==================
export default function Tuner() {
  const { note, frequency, cents } = useTuner();

  return (
    <View style={styles.container}>
      <TunerDial cents={cents} />
      <Text style={styles.note}>{note}</Text>
      <Text style={styles.data}>{frequency.toFixed(1)} Hz</Text>
      <Text style={styles.data}>{cents} cents</Text>
    </View>
  );
}

// ================== Styles ==================
const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  note: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 16,
  },
  data: {
    fontSize: 16,
    marginTop: 8,
  },
});
