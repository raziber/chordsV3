// AuthButton.tsx
import React from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Ionicons, FontAwesome6 } from "@expo/vector-icons";
import { ThemedText } from "@/components/ThemedText";

type Provider = "google" | "facebook" | "apple" | "x" | "email";

interface AuthButtonProps {
  provider: Provider;
  onPress?: () => void;
}

const providerConfig: Record<
  Provider,
  { label: string; bg: string; textColor: string; icon: React.ReactNode }
> = {
  google: {
    label: "Continue with Google",
    bg: "#0B0B0B",
    textColor: "#fff",
    icon: <Ionicons name="logo-google" size={24} color="#4285F4" />,
  },
  facebook: {
    label: "Continue with Facebook",
    bg: "#0B0B0B",
    textColor: "#fff",
    icon: <Ionicons name="logo-facebook" size={24} color="#1877F2" />,
  },
  apple: {
    label: "Continue with Apple",
    bg: "#0B0B0B",
    textColor: "#fff",
    icon: <Ionicons name="logo-apple" size={24} color="#fff" />,
  },
  x: {
    label: "Continue with X",
    bg: "#0B0B0B",
    textColor: "#fff",
    icon: <FontAwesome6 name="x-twitter" size={22} color="#fff" />,
  },
  email: {
    label: "Sign up",
    bg: "#FF5A17",
    textColor: "#000",
    icon: <View style={{ width: 24 }} />, // no icon, keeps spacing
  },
};

export default function AuthButton({ provider, onPress }: AuthButtonProps) {
  const { label, bg, textColor, icon } = providerConfig[provider];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg },
        provider === "email" && { borderWidth: 0 },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={styles.iconWrap}>{icon}</View>
      <ThemedText style={[styles.label, { color: textColor }]}>
        {label}
      </ThemedText>
      <View style={styles.iconWrap} /> {/* spacer */}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    height: 45,
    width: 340,
    borderWidth: 1,
    borderColor: "#fff",
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "800",
  },
  iconWrap: {
    width: 28,
    alignItems: "center",
  },
});
