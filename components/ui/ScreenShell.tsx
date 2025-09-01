// ui/ScreenShell.tsx
import React, { ReactNode } from "react";
import {
  StatusBar,
  View,
  ScrollView,
  StyleSheet,
  ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  children?: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  scroll?: boolean; // default true
  style?: ViewStyle; // outer container style
  contentContainerStyle?: ViewStyle; // padding/margin for content
};

export default function ScreenShell({
  children,
  header,
  footer,
  scroll = true,
  style,
  contentContainerStyle,
}: Props) {
  const Body: any = scroll ? ScrollView : View;
  const contentStyle = [styles.content, contentContainerStyle];

  return (
    <SafeAreaView style={styles.root} edges={["top", "left", "right"]}>
      <StatusBar barStyle="light-content" />
      {header}

      {scroll ? (
        <Body style={[styles.body, style]} contentContainerStyle={contentStyle}>
          {children}
        </Body>
      ) : (
        <Body style={[styles.body, style]}>
          <View style={contentStyle}>{children}</View>
        </Body>
      )}

      {footer}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#000" },
  body: { flex: 1 },
  content: {
    paddingHorizontal: 4,
    paddingTop: 0,
  },
});
