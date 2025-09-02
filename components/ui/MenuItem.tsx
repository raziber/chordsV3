// ui/MenuItem.tsx
import React, { ReactNode, memo } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";

type Props = {
  title: string;
  badges?: string[]; // e.g., ["Username", "Billing"]
  icon?: ReactNode; // e.g., <IconsBig color="#EBEBEB" size={40.41} />
  onPress?: () => void; // optional tap
};

const TOKENS = {
  bgDefault: "#000000",
  textPrimary: "#EBEBEB",
  textSecondary: "#BBBBBB",
  iconSize: 40.41,
  gapIconFrame: 9,
  gapTitleBadges: 5,
  dotSize: 3,
};

export const MenuItem = memo(function MenuItem({
  title,
  badges = [],
  icon,
  onPress,
}: Props) {
  const content = (
    <View style={styles.root}>
      <View style={styles.iconBox}>{icon}</View>

      <View style={styles.frame}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>

        {badges.length > 0 && (
          <View style={styles.badgesRow}>
            {badges.map((b, i) => (
              <React.Fragment key={`${b}-${i}`}>
                {i > 0 && <View style={styles.dot} />}
                <Text numberOfLines={1} style={styles.badgeText}>
                  {b}
                </Text>
              </React.Fragment>
            ))}
          </View>
        )}
      </View>
    </View>
  );

  return onPress ? (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1.0 }]}
    >
      {content}
    </Pressable>
  ) : (
    content
  );
});

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: TOKENS.bgDefault,
    overflow: "hidden",
  },
  iconBox: {
    width: TOKENS.iconSize,
    height: TOKENS.iconSize,
    alignItems: "center",
    justifyContent: "center",
    marginRight: TOKENS.gapIconFrame, // avoid RN gap compatibility issues
  },
  frame: {
    justifyContent: "center",
    flexShrink: 1,
  },
  title: {
    color: TOKENS.textPrimary,
    fontSize: 16,
    fontWeight: "500", // Inter Medium if linked
    textAlign: "left",
    includeFontPadding: false,
    marginBottom: TOKENS.gapTitleBadges,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    height: 12,
  },
  badgeText: {
    color: TOKENS.textSecondary,
    fontSize: 12,
    fontWeight: "400",
    textAlign: "left",
    includeFontPadding: false,
  },
  dot: {
    width: TOKENS.dotSize,
    height: TOKENS.dotSize,
    borderRadius: TOKENS.dotSize / 2,
    backgroundColor: TOKENS.textSecondary,
    marginHorizontal: 4,
  },
});
