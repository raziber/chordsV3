/**
 * Guitar tuner screen with dial and pitch information
 * Author: Razi Berg
 */

// ========================== Imports ==========================
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  View,
} from 'react-native';
import { PitchDetector } from 'react-native-pitch-detector';

import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

// ========================= Constants =========================
const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const MAX_CENTS = 50;

// ========================== Component ========================
export default function Tuner() {
  const [note, setNote] = useState('-');
  const [frequency, setFrequency] = useState(0);
  const [cents, setCents] = useState(0);
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let cleanup = () => {};

    const handlePitch = (hz: number) => {
      const midi = Math.round(12 * Math.log2(hz / 440) + 69);
      const noteName = NOTE_NAMES[midi % 12];
      const noteFreq = 440 * Math.pow(2, (midi - 69) / 12);
      const diff = 1200 * Math.log2(hz / noteFreq);

      setNote(noteName);
      setFrequency(hz);
      setCents(diff);

      Animated.timing(rotation, {
        toValue: Math.max(-MAX_CENTS, Math.min(MAX_CENTS, diff)),
        duration: 200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }).start();
    };

    const startWeb = async () => {
      if (!navigator?.mediaDevices?.getUserMedia) {
        return () => {};
      }
      let isMounted = true;
      const audioContext = new (window.AudioContext ||
        (window as any).webkitAudioContext)();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 2048;
      source.connect(analyser);
      const data = new Float32Array(analyser.fftSize);
      const { AMDF } = await import('pitchfinder');
      const detectPitch = AMDF({ sampleRate: audioContext.sampleRate });

      const update = () => {
        analyser.getFloatTimeDomainData(data);
        const pitch = detectPitch(data);
        if (pitch && isMounted) {
          handlePitch(pitch);
        }
        requestAnimationFrame(update);
      };
      update();

      return () => {
        isMounted = false;
        audioContext.close();
      };
    };

    const requestMicPermission = async () => {
      if (Platform.OS === 'android') {
        const status = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        );
        return status === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    };

    const startNative = async () => {
      if (!(await requestMicPermission())) {
        return () => {};
      }
      await PitchDetector.start();
      PitchDetector.addListener(({ frequency }) => {
        if (frequency) {
          handlePitch(frequency);
        }
      });
      return () => {
        PitchDetector.removeListener();
        PitchDetector.stop();
      };
    };

    if (Platform.OS === 'web') {
      startWeb().then((c) => (cleanup = c));
    } else {
      startNative().then((c) => (cleanup = c));
    }

    return () => cleanup();
  }, [rotation]);

  const needleStyle = {
    transform: [
      {
        rotate: rotation.interpolate({
          inputRange: [-MAX_CENTS, MAX_CENTS],
          outputRange: ['-45deg', '45deg'],
        }),
      },
    ],
  };

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title" style={styles.noteText}>
        {note}
      </ThemedText>
      <View style={styles.dial}>
        <Animated.View style={[styles.needle, needleStyle]} />
      </View>
      <ThemedText style={styles.infoText}>{frequency.toFixed(2)} Hz</ThemedText>
      <ThemedText style={styles.infoText}>{cents.toFixed(1)} cents</ThemedText>
    </ThemedView>
  );
}

// =========================== Styles ==========================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dial: {
    width: 200,
    height: 100,
    borderTopLeftRadius: 100,
    borderTopRightRadius: 100,
    borderWidth: 4,
    borderColor: '#999',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginVertical: 24,
  },
  needle: {
    width: 2,
    height: 80,
    backgroundColor: '#e53935',
  },
  noteText: {
    marginBottom: 16,
  },
  infoText: {
    marginTop: 8,
  },
});

