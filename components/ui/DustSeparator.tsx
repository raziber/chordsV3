// DustSeparator.tsx
import React, { useMemo, useState, useCallback } from "react";
import { View, Text, StyleSheet, LayoutChangeEvent } from "react-native";
import { Canvas, Circle, Group, Blur, vec } from "@shopify/react-native-skia";

/* rng */
function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hexA = (a: number) =>
  Math.round(Math.max(0, Math.min(1, a)) * 255)
    .toString(16)
    .padStart(2, "0")
    .toUpperCase();

type WidthMode =
  | { mode: "px"; value: number }
  | { mode: "percent"; value: number }; // 0..1 of parent width

type Props = {
  title?: string;
  width?: WidthMode; // default: {mode:'percent', value:1}
  height?: number; // dust band height
  color?: string;
  seed?: number | string;

  density?: number;
  bandSpread?: number; // vertical stdev
  centerBias?: number; // 1..3 (higher => denser near center)

  gapPx?: number; // fixed dust-free width under title
  gapPadding?: number; // if auto (measured), add padding

  // size/alpha/glow knobs
  coreRadiusMin?: number;
  coreRadiusMax?: number;
  coreAlphaMin?: number;
  coreAlphaMax?: number;
  glowScale?: number;
  glowAlpha?: number;
  glowBlur?: number;
  colorJitter?: number;

  fontSize?: number;
  leftRightPadding?: number; // inner horizontal padding inside width
};

export default function DustSeparator({
  title = "Verse",
  width = { mode: "percent", value: 1 },
  height = 56,
  color = "#FF5A16",
  seed = Date.now(),

  density = 170,
  bandSpread = 9,
  centerBias = 1.25,

  gapPx, // if undefined we'll auto-measure
  gapPadding = 16,

  coreRadiusMin = 0.7,
  coreRadiusMax = 2.8,
  coreAlphaMin = 0.28,
  coreAlphaMax = 0.85,
  glowScale = 2.6,
  glowAlpha = 0.14,
  glowBlur = 3.8,
  colorJitter = 0.06,

  fontSize = 28,
  leftRightPadding = 0,
}: Props) {
  // parent width
  const [parentW, setParentW] = useState(0);
  const onParentLayout = useCallback((e: LayoutChangeEvent) => {
    setParentW(e.nativeEvent.layout.width);
  }, []);
  const canvasW =
    width.mode === "px" ? width.value : Math.max(0, parentW * width.value);

  // title measurement for an exact dust-free gap
  const [titleW, setTitleW] = useState<number | null>(null);
  const onTitleLayout = useCallback(
    (e: LayoutChangeEvent) => setTitleW(e.nativeEvent.layout.width),
    []
  );
  const effectiveGap = gapPx ?? (titleW ? titleW + gapPadding : 0); // until measured, no gap

  // seed -> number
  const seedNum = useMemo(() => {
    if (typeof seed === "number") return seed;
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }, [seed]);
  const rnd = useMemo(() => mulberry32(seedNum), [seedNum]);

  // particle layout WITHOUT edge clumping:
  // sample side (L/R), then sample x inside that side's interval.
  const particles = useMemo(() => {
    if (!canvasW) return [];
    const cx = canvasW / 2;
    const innerLeft = leftRightPadding;
    const innerRight = canvasW - leftRightPadding;

    // intervals
    const gapHalf = (effectiveGap ?? 0) / 2;
    const leftMax = Math.max(innerLeft, cx - gapHalf);
    const rightMin = Math.min(innerRight, cx + gapHalf);

    const list: { x: number; y: number; r: number; a: number; ga: number }[] =
      [];

    for (let i = 0; i < density; i++) {
      const sideLeft = rnd() < 0.5;

      // pick u in 0..1 then bias towards its side's outer edge using centerBias
      const u = Math.pow(rnd(), centerBias); // bias toward 0
      let x: number;
      if (sideLeft) {
        // map u from [0..1] to [innerLeft .. leftMax], denser near leftMax? No.
        // We want denser near center (leftMax) -> invert mapping
        x = leftMax - u * (leftMax - innerLeft);
      } else {
        // right: denser near center (rightMin)
        x = rightMin + u * (innerRight - rightMin);
      }

      const g = (rnd() + rnd() + rnd() + rnd() - 2) * (bandSpread / 2);
      const y = height / 2 + g;

      const r =
        coreRadiusMin + Math.pow(rnd(), 2.2) * (coreRadiusMax - coreRadiusMin);
      const a =
        coreAlphaMin + Math.pow(rnd(), 2.0) * (coreAlphaMax - coreAlphaMin);
      const ga = Math.max(0, glowAlpha + (rnd() - 0.5) * glowAlpha * 0.4);

      list.push({ x, y, r, a, ga });
    }
    return list;
  }, [
    canvasW,
    height,
    density,
    bandSpread,
    centerBias,
    effectiveGap,
    rnd,
    coreRadiusMin,
    coreRadiusMax,
    coreAlphaMin,
    coreAlphaMax,
    glowAlpha,
    leftRightPadding,
  ]);

  const tint = (hex: string, factor: number) => {
    const m = hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return hex;
    const scale = (i: number) =>
      Math.round(Math.max(0, Math.min(255, parseInt(m[i], 16) * factor)))
        .toString(16)
        .padStart(2, "0");
    return `#${scale(1)}${scale(2)}${scale(3)}`;
  };

  return (
    <View onLayout={onParentLayout} style={[styles.outer]}>
      {canvasW > 0 && (
        <View style={[styles.wrap, { width: canvasW }]}>
          <Canvas style={{ width: canvasW, height }}>
            <Group blendMode="plus">
              {particles.map((p, i) => {
                const jitter = colorJitter
                  ? 1 - colorJitter / 2 + rnd() * colorJitter
                  : 1;
                const cCore = `${tint(color, jitter)}${hexA(p.a)}`;
                const cGlow = `${tint(color, jitter)}${hexA(p.ga)}`;
                return (
                  <Group key={i}>
                    <Circle c={vec(p.x, p.y)} r={p.r * glowScale} color={cGlow}>
                      <Blur blur={glowBlur} />
                    </Circle>
                    <Circle c={vec(p.x, p.y)} r={p.r} color={cCore} />
                  </Group>
                );
              })}
            </Group>
          </Canvas>

          <Text
            onLayout={onTitleLayout}
            style={[styles.title, { color, fontSize }]}
          >
            {title}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { alignSelf: "stretch" },
  wrap: { alignSelf: "center", height: 72, justifyContent: "center" },
  title: {
    position: "absolute",
    alignSelf: "center",
    fontWeight: "700",
  },
});
