/**
 * Section separator component with decorative lines on either side of the title
 * Author: Razi Berg
 */

import React, { useState } from "react";
import { View, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Canvas,
  Group,
  Rect,
  vec,
  LinearGradient as SkiaLinearGradient,
  RadialGradient,
  Blur,
} from "@shopify/react-native-skia";
import { ThemedText } from "@/components/ThemedText";

// ======================= Types =======================
interface SectionSeparatorProps {
  title: string;
}

// ======================= Constants =======================
const SEPARATOR_COLOR = "255,64,129"; // #ff4081

// Glow effect constants (matching SkiaTest)
const GLOW_SIZE = 0.4;
const GLOW_COLOR = "#FFFFFF"; // White glow

// ======================= Component =======================
export const SectionSeparator: React.FC<SectionSeparatorProps> = ({
  title,
}) => {
  // ======================= State for Dynamic Sizing =======================
  const [titleDimensions, setTitleDimensions] = useState({
    width: 0,
    height: 0,
  });

  // ======================= Glow Calculations =======================
  const TITLE_H = titleDimensions.height || 32; // fallback height
  const R = 80; // Fixed small radius for more rectangular shape
  const GLOW_PAD = 300 * GLOW_SIZE; // Reduced padding for tighter glow

  // Use measured width or fallback if not measured yet
  const TITLE_W = titleDimensions.width || 100;
  const W = TITLE_W + GLOW_PAD * 2;
  const H = TITLE_H + GLOW_PAD * 2;
  // ======================= Render =======================
  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[
          `rgba(${SEPARATOR_COLOR},0)`, // fully transparent
          `rgba(${SEPARATOR_COLOR},1)`, // fully opaque
        ]}
        style={styles.gradientLine}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />

      {/* ======================= Glowing Title Container ======================= */}
      <View style={styles.titleContainer}>
        {/* Glow canvas behind the title - only render if we have measurements */}
        {titleDimensions.width > 0 && (
          <Canvas style={{ width: W, height: H, position: "absolute" }}>
            <Group>
              {/* Soft blur over everything we draw in this group */}
              <Blur blur={28 * GLOW_SIZE} />

              {/* Middle bar glow (linear, fades at ends) - more rectangular */}
              <Rect
                x={GLOW_PAD}
                y={GLOW_PAD - 8 * GLOW_SIZE}
                width={TITLE_W}
                height={TITLE_H + 16 * GLOW_SIZE}
              >
                <SkiaLinearGradient
                  start={vec(GLOW_PAD, H / 2)}
                  end={vec(GLOW_PAD + TITLE_W, H / 2)}
                  colors={[
                    `${GLOW_COLOR}00`,
                    `${GLOW_COLOR}BF`,
                    `${GLOW_COLOR}BF`,
                    `${GLOW_COLOR}00`,
                  ]}
                  positions={[0, 0.2, 0.8, 1]}
                />
              </Rect>

              {/* Left rectangular glow */}
              <Rect
                x={GLOW_PAD - 20 * GLOW_SIZE}
                y={GLOW_PAD - 12 * GLOW_SIZE}
                width={30 * GLOW_SIZE}
                height={TITLE_H + 24 * GLOW_SIZE}
              >
                <SkiaLinearGradient
                  start={vec(GLOW_PAD - 20 * GLOW_SIZE, H / 2)}
                  end={vec(GLOW_PAD + 10 * GLOW_SIZE, H / 2)}
                  colors={[`${GLOW_COLOR}80`, `${GLOW_COLOR}00`]}
                />
              </Rect>

              {/* Right rectangular glow */}
              <Rect
                x={GLOW_PAD + TITLE_W - 10 * GLOW_SIZE}
                y={GLOW_PAD - 12 * GLOW_SIZE}
                width={30 * GLOW_SIZE}
                height={TITLE_H + 24 * GLOW_SIZE}
              >
                <SkiaLinearGradient
                  start={vec(GLOW_PAD + TITLE_W - 10 * GLOW_SIZE, H / 2)}
                  end={vec(GLOW_PAD + TITLE_W + 20 * GLOW_SIZE, H / 2)}
                  colors={[`${GLOW_COLOR}00`, `${GLOW_COLOR}80`]}
                />
              </Rect>
            </Group>
          </Canvas>
        )}

        {/* Foreground title - measures itself and updates state */}
        <View
          style={[styles.pill, { borderRadius: R }]}
          onLayout={(event) => {
            const { width, height } = event.nativeEvent.layout;
            setTitleDimensions({ width, height });
          }}
        >
          <ThemedText style={styles.title}>{title}</ThemedText>
        </View>
      </View>

      <LinearGradient
        colors={[
          `rgba(${SEPARATOR_COLOR},1)`, // fully opaque
          `rgba(${SEPARATOR_COLOR},0)`, // fully transparent
        ]}
        style={styles.gradientLine}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
      />
    </View>
  );
};

// ======================= Styles =======================
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 20,
    marginHorizontal: 16,
  },
  gradientLine: {
    height: 2,
    flex: 1,
  },
  titleContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 16,
  },
  pill: {
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  title: {
    fontSize: 16,
    fontFamily: "Inter_18pt-Bold",
    color: "#ffffff",
    textAlign: "center",
  },
});
