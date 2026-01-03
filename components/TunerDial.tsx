// Dial component indicating tuning offset
// Author: Razi Berg

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';

// ================== Constants ==================
const SIZE = 200;
const RADIUS = 80;
const MAX_CENTS = 50;
const SWEEP_DEGREES = 90;

// ================== Component ==================
type Props = { cents: number };

export default function TunerDial({ cents }: Props) {
  const clamped = Math.max(-MAX_CENTS, Math.min(MAX_CENTS, cents));
  const angle = (clamped / MAX_CENTS) * (SWEEP_DEGREES / 2);
  const rad = (angle * Math.PI) / 180;
  const center = SIZE / 2;
  const x = center + RADIUS * Math.sin(rad);
  const y = center - RADIUS * Math.cos(rad);

  return (
    <View style={styles.wrapper}>
      <Svg width={SIZE} height={SIZE}>
        <Circle cx={center} cy={center} r={RADIUS} stroke="gray" strokeWidth={4} fill="none" />
        <Line x1={center} y1={center} x2={x} y2={y} stroke="red" strokeWidth={4} />
      </Svg>
    </View>
  );
}

// ================== Styles ==================
const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
