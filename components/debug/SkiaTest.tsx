/**
 * Simple Skia test component to verify @shopify/react-native-skia is working
 * Author: Razi Berg
 */

import {
  Canvas,
  Circle,
  Group,
  RoundedRect,
  Rect,
  vec,
  LinearGradient,
  RadialGradient,
  Blur,
} from "@shopify/react-native-skia";
import { StyleSheet, View, Text } from "react-native";
import { useState } from "react";
import { ThemedText } from "../ThemedText";
import { ThemedView } from "../ThemedView";

export default function SkiaTest() {
  // ======================= State for Dynamic Sizing =======================
  const [pillDimensions, setPillDimensions] = useState({ width: 0, height: 0 });

  // ======================= Glow Pill Constants =======================
  const PILL_H = 48;
  const R = PILL_H / 2;

  // Control glow size: 1.0 = normal, 0.5 = small, 2.0 = large
  const GLOW_SIZE = 0.5;

  const GLOW_PAD = 100 * GLOW_SIZE; // how far the glow extends
  const COLOR = "#FFFFFF";

  // Use measured width or fallback to 200 if not measured yet
  const PILL_W = pillDimensions.width || 200;
  const W = PILL_W + GLOW_PAD * 2;
  const H = PILL_H + GLOW_PAD * 2;

  return (
    <ThemedView style={styles.container}>
      <ThemedText style={styles.title}>Skia Test</ThemedText>
      <ThemedText style={styles.subtitle}>
        If you see a glowing white pill below, Skia is working perfectly!
      </ThemedText>

      {/* ======================= Glow Pill Effect ======================= */}
      <View style={styles.glowContainer}>
        {/* Glow canvas behind the pill - only render if we have measurements */}
        {pillDimensions.width > 0 && (
          <Canvas style={{ width: W, height: H, position: "absolute" }}>
            <Group>
              {/* Soft blur over everything we draw in this group */}
              <Blur blur={28 * GLOW_SIZE} />

              {/* Middle bar glow (linear, fades at ends) */}
              <Rect
                x={GLOW_PAD + R}
                y={GLOW_PAD - 18 * GLOW_SIZE}
                width={PILL_W - 2 * R}
                height={PILL_H + 36 * GLOW_SIZE}
              >
                <LinearGradient
                  start={vec(GLOW_PAD + R, H / 2)}
                  end={vec(GLOW_PAD + PILL_W - R, H / 2)}
                  colors={[
                    `${COLOR}00`,
                    `${COLOR}BF`,
                    `${COLOR}BF`,
                    `${COLOR}00`,
                  ]}
                  positions={[0, 0.3, 0.7, 1]}
                />
              </Rect>

              {/* Left radial halo */}
              <Rect
                x={GLOW_PAD - 36 * GLOW_SIZE}
                y={GLOW_PAD - 36 * GLOW_SIZE}
                width={R * 2 + 72 * GLOW_SIZE}
                height={R * 2 + 72 * GLOW_SIZE}
              >
                <RadialGradient
                  c={vec(GLOW_PAD + R, GLOW_PAD + R)}
                  r={R + 36 * GLOW_SIZE}
                  colors={[
                    `${COLOR}D9`,
                    `${COLOR}00`,
                  ]} /* opaque -> transparent */
                />
              </Rect>

              {/* Right radial halo */}
              <Rect
                x={GLOW_PAD + PILL_W - 3 * R - 36 * GLOW_SIZE}
                y={GLOW_PAD - 36 * GLOW_SIZE}
                width={R * 2 + 72 * GLOW_SIZE}
                height={R * 2 + 72 * GLOW_SIZE}
              >
                <RadialGradient
                  c={vec(GLOW_PAD + PILL_W - R, GLOW_PAD + R)}
                  r={R + 36 * GLOW_SIZE}
                  colors={[`${COLOR}D9`, `${COLOR}00`]}
                />
              </Rect>
            </Group>
          </Canvas>
        )}

        {/* Foreground pill - measures itself and updates state */}
        <View
          style={[styles.pill, { height: PILL_H, borderRadius: R }]}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setPillDimensions({ width, height });
          }}
        >
          <Text style={styles.pillText}>Verse 1</Text>
        </View>
      </View>

      {/* ======================= Simple Circle Test ======================= */}
      <ThemedText style={styles.sectionTitle}>Basic Circle Test:</ThemedText>
      <View style={styles.canvasContainer}>
        <Canvas style={styles.canvas}>
          <Group>
            <Circle cx={100} cy={100} r={50} color="#007AFF" />
          </Group>
        </Canvas>
      </View>

      <ThemedText style={styles.description}>
        Both effects should render if Skia is working correctly. The glow pill
        demonstrates advanced gradients and blur effects.
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#000",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
  },
  glowContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    marginBottom: 30,
  },
  pill: {
    backgroundColor: "#000000ff",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  pillText: {
    color: "#cccccc",
    fontSize: 20,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 15,
    marginTop: 10,
  },
  canvasContainer: {
    borderWidth: 1,
    borderColor: "#000",
    borderRadius: 8,
    marginBottom: 20,
  },
  canvas: {
    width: 200,
    height: 200,
  },
  description: {
    fontSize: 14,
    textAlign: "center",
    opacity: 0.7,
    maxWidth: 300,
  },
});
