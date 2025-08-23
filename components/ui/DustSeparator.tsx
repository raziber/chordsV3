/**
 * DustSeparator
 *
 * A React Native + Skia component that renders a horizontal glowing "ember dust" band
 * with a centered section title (e.g. "Verse"). Used as a stylish separator between
 * text sections. The dust appears left/right of the title, leaving a clear gap behind it.
 *
 * Args:
 * - title (string): Text shown in the center. Default "Verse".
 * - titleColor (string): Color of the title text. Defaults to dust color if omitted.
 * - width ({mode:"px"| "percent", value:number}): Width of separator, in pixels or % of parent.
 * - height (number): Height of dust band canvas. Default 56.
 * - color (string): Base ember color (#RRGGBB). Default "#FF5A16".
 * - seed (number|string): RNG seed; use fixed seed for stable layouts or omit for random.
 *
 * - density (number): How many particles to draw. More = denser band.
 * - centerBias (number): Horizontal bias (1=linear, >1 concentrates dust near center edges).
 * - leftRightPadding (number): Empty padding inside the band edges.
 *
 * - gapPx (number): Fixed dust-free gap under title. If omitted, auto-measured.
 * - gapPadding (number): Extra margin added to measured title width. Default 16.
 *
 * Particle Size Distribution:
 * - sizeMode ("power"|"mix"): How to sample dot sizes.
 *   • "power": r = lerp(min,max,u^sizeCurve).
 *   • "mix": choose between small and large ranges.
 * - sizeCurve (number): Skews size distribution (>1 = more small, <1 = more large).
 * - coreRadiusMin/coreRadiusMax (number): Dot size bounds (px).
 * - smallRatio (0..1): % of particles in the small range (mix mode).
 * - smallRange ([min,max]): Radii for small dots (mix mode).
 * - largeRange ([min,max]): Radii for large dots (mix mode).
 *
 * Particle Alpha & Glow:
 * - coreAlphaMin/coreAlphaMax (number): Core opacity range (0..1).
 * - glowScale (number): Glow radius multiplier vs core radius.
 * - glowAlpha (number): Glow opacity (0..1).
 * - glowBlur (number): Blur radius for glow.
 *
 * Spread Profile (vertical band thickness vs distance from center):
 * - spreadCenter (number): Std dev at the center.
 * - spreadEdge (number): Std dev near edges.
 * - spreadCurve (number): Controls interpolation ( >1 convex, <1 concave).
 *
 * Other:
 * - colorJitter (number): Random brightness variation (0..0.5 typical).
 * - fontSize (number): Title font size. Default 28.
 *
 * Example:
 * <DustSeparator
 *   title="Chorus"
 *   width={{mode:"percent", value:0.9}}
 *   density={200}
 *   sizeMode="mix"
 *   smallRatio={0.8}
 *   spreadCenter={7}
 *   spreadEdge={12}
 *   glowAlpha={0.12}
 * />
 */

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
  | { mode: "percent"; value: number }; // 0..1 of parent

type SizeMode = "power" | "mix";

type Props = {
  title?: string;
  width?: WidthMode; // % or px
  height?: number; // canvas band height
  color?: string;
  seed?: number | string;

  density?: number; // number of particles
  centerBias?: number; // 1..3 (horz bias toward center boundary)
  leftRightPadding?: number; // inner padding

  // dust-free zone under the title
  gapPx?: number; // fixed
  gapPadding?: number; // added to measured title width

  // ----- SIZE DISTRIBUTION -----
  sizeMode?: SizeMode; // "power" (default) or "mix"
  // power mode: r = lerp(min,max, u^sizeCurve)
  sizeCurve?: number; // >1 => more small dots, <1 => more big
  coreRadiusMin?: number;
  coreRadiusMax?: number;

  // mix mode: choose small vs large bucket
  smallRatio?: number; // 0..1 chance to pick small range
  smallRange?: [number, number];
  largeRange?: [number, number];

  // alpha for cores
  coreAlphaMin?: number;
  coreAlphaMax?: number;

  // glow controls
  glowScale?: number;
  glowAlpha?: number;
  glowBlur?: number;

  // ----- SPREAD PROFILE (vertical stdev vs center distance) -----
  // localSpread = lerp(spreadCenter, spreadEdge, norm^spreadCurve)
  spreadCenter?: number; // stdev at x=center
  spreadEdge?: number; // stdev near the edges
  spreadCurve?: number; // >1 convex, <1 concave

  // color jitter (brightness)
  colorJitter?: number;

  fontSize?: number;
  titleColor?: string;
};

export default function DustSeparator({
  title = "Verse",
  width = { mode: "percent", value: 1 },
  height = 56,
  color = "#FF5A16",
  seed = Date.now(),

  density = 170,
  centerBias = 1.25,
  leftRightPadding = 0,

  gapPx,
  gapPadding = 16,

  // size (power mode defaults)
  sizeMode = "power",
  sizeCurve = 2.0,
  coreRadiusMin = 0.7,
  coreRadiusMax = 2.8,

  // size (mix mode defaults)
  smallRatio = 0.75,
  smallRange = [0.6, 1.4],
  largeRange = [1.8, 3.2],

  // alpha
  coreAlphaMin = 0.28,
  coreAlphaMax = 0.85,

  // glow
  glowScale = 2.6,
  glowAlpha = 0.14,
  glowBlur = 3.8,

  // spread profile
  spreadCenter = 7.5,
  spreadEdge = 11,
  spreadCurve = 1.2,

  colorJitter = 0.06,
  fontSize = 28,
  titleColor,
}: Props) {
  // parent width
  const [parentW, setParentW] = useState(0);
  const onParentLayout = useCallback((e: LayoutChangeEvent) => {
    setParentW(e.nativeEvent.layout.width);
  }, []);
  const canvasW =
    width.mode === "px" ? width.value : Math.max(0, parentW * width.value);

  // title width for dust-free gap
  const [titleW, setTitleW] = useState<number | null>(null);
  const onTitleLayout = useCallback((e: LayoutChangeEvent) => {
    setTitleW(e.nativeEvent.layout.width);
  }, []);
  const effectiveGap = gapPx ?? (titleW ? titleW + gapPadding : 0);

  // seed -> number
  const seedNum = useMemo(() => {
    if (typeof seed === "number") return seed;
    let h = 2166136261;
    const s = String(seed);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }, [seed]);
  const rnd = useMemo(() => mulberry32(seedNum), [seedNum]);

  // helpers
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
  const tint = (hex: string, factor: number) => {
    const m = hex.match(/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    if (!m) return hex;
    const sc = (i: number) =>
      Math.round(Math.max(0, Math.min(255, parseInt(m[i], 16) * factor)))
        .toString(16)
        .padStart(2, "0");
    return `#${sc(1)}${sc(2)}${sc(3)}`;
  };

  // radius sampler with controls
  const sampleRadius = () => {
    if (sizeMode === "mix") {
      const pickSmall = rnd() < smallRatio;
      const [mn, mx] = pickSmall ? smallRange : largeRange;
      return lerp(mn, mx, rnd());
    } else {
      // power law
      const u = Math.max(1e-6, rnd());
      const t = Math.pow(u, sizeCurve);
      return lerp(coreRadiusMin, coreRadiusMax, t);
    }
  };

  // vertical spread profile based on distance from center
  const localSpreadAt = (x: number, w: number) => {
    const cx = w / 2;
    const half = w / 2;
    const norm = Math.min(1, Math.abs(x - cx) / half); // 0 center -> 1 edge
    const shaped = Math.pow(norm, spreadCurve);
    return lerp(spreadCenter, spreadEdge, shaped);
  };

  // particles
  const particles = useMemo(() => {
    if (!canvasW) return [];
    const cx = canvasW / 2;
    const innerLeft = leftRightPadding;
    const innerRight = canvasW - leftRightPadding;

    const gapHalf = (effectiveGap ?? 0) / 2;
    const leftMax = Math.max(innerLeft, cx - gapHalf);
    const rightMin = Math.min(innerRight, cx + gapHalf);

    const list: { x: number; y: number; r: number; a: number; ga: number }[] =
      [];

    for (let i = 0; i < density; i++) {
      const sideLeft = rnd() < 0.5;
      const u = Math.pow(rnd(), centerBias); // bias toward center boundary
      let x: number;
      if (sideLeft) x = leftMax - u * (leftMax - innerLeft);
      else x = rightMin + u * (innerRight - rightMin);

      // local vertical spread driven by distance from center
      const s = localSpreadAt(x, canvasW);
      const g = (rnd() + rnd() + rnd() + rnd() - 2) * (s / 2);
      const y = height / 2 + g;

      const r = sampleRadius();
      const a = lerp(coreAlphaMin, coreAlphaMax, Math.pow(rnd(), 2.0));
      const ga = Math.max(0, glowAlpha + (rnd() - 0.5) * glowAlpha * 0.4);

      list.push({ x, y, r, a, ga });
    }
    return list;
  }, [
    canvasW,
    height,
    density,
    centerBias,
    effectiveGap,
    leftRightPadding,
    coreAlphaMin,
    coreAlphaMax,
    glowAlpha,
    rnd,
    sizeMode,
    sizeCurve,
    coreRadiusMin,
    coreRadiusMax,
    smallRatio,
    smallRange,
    largeRange,
    spreadCenter,
    spreadEdge,
    spreadCurve,
  ]);

  return (
    <View onLayout={onParentLayout} style={styles.outer}>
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
            style={[styles.title, { color: titleColor ?? color, fontSize }]}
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
    top: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
});
