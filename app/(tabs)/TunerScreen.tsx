/**
 * TunerScreen - displays mock tuner frequency
 * Author: Razi Berg
 */
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { requestRecordingPermissionsAsync } from 'expo-audio';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';
import { Tuner, type TunerReading } from '@/lib/tuner';

const CONFIDENCE_THRESHOLD = 0.7;
const LISTENING_TEXT = 'Listening...';
const REQUESTING_PERMISSION_TEXT = 'Requesting mic access...';
const PERMISSION_DENIED_TEXT = 'Microphone permission is required.';

export default function TunerScreen() {
  const [hz, setHz] = useState<number | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);

  const handleReading = (reading: TunerReading) => {
    if (reading.confidence >= CONFIDENCE_THRESHOLD) {
      setHz(reading.hz);
    }
  };

  const requestMicPermission = async () => {
    const { status } = await requestRecordingPermissionsAsync();
    const granted = status === 'granted';
    setPermissionGranted(granted);
    return granted;
  };

  const startTuner = () => {
    Tuner.start();
    return Tuner.subscribe(handleReading);
  };

  useEffect(() => {
    let unsubscribe: () => void = () => {};
    const init = async () => {
      if (await requestMicPermission()) {
        unsubscribe = startTuner();
      }
    };
    init();
    return () => {
      unsubscribe();
      Tuner.stop();
    };
  }, []);

  const getDisplayText = () => {
    if (permissionGranted === null) return REQUESTING_PERMISSION_TEXT;
    if (!permissionGranted) return PERMISSION_DENIED_TEXT;
    return hz ? hz.toFixed(2) : LISTENING_TEXT;
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">{getDisplayText()}</ThemedText>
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
