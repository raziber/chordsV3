/**
 * TunerScreen - displays mock tuner frequency
 * Author: Razi Berg
 */
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Tuner, type TunerReading } from '@/lib/tuner';

const CONFIDENCE_THRESHOLD = 0.7;
const LISTENING_TEXT = 'Listening...';

export default function TunerScreen() {
  const [hz, setHz] = useState<number | null>(null);

  useEffect(() => {
    Tuner.start();
    const unsubscribe = Tuner.subscribe((reading: TunerReading) => {
      if (reading.confidence >= CONFIDENCE_THRESHOLD) {
        setHz(reading.hz);
      }
    });

    return () => {
      unsubscribe();
      Tuner.stop();
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">
        {hz ? hz.toFixed(2) : LISTENING_TEXT}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
