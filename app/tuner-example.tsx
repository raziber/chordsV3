/**
 * Example screen that displays detected pitch.
 * Author: Razi Berg
 */

import { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
import { Tuner } from '../lib/tuner';

export default function TunerExample() {
  const [hz, setHz] = useState(0);

  useEffect(() => {
    Audio.requestPermissionsAsync();
    const un = Tuner.subscribe(f => {
      if (f.confidence >= 0.7) setHz(f.hz);
    });
    Tuner.start({ window: 2048, hop: 256 });
    return () => {
      un();
      Tuner.stop();
    };
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{hz.toFixed(2)} Hz</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 32,
  },
});
