// HeaderLeading.tsx
import React from "react";
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  ViewStyle,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { ThemedText } from "@/components/ThemedText";

type Props = {
  title: string | undefined;
  avatarUri?: string;
  style?: ViewStyle;
  onAvatarPress?: () => void; // optional override
};

export default function HeaderLeading({
  title,
  avatarUri,
  style,
  onAvatarPress,
}: Props) {
  const { user, signOut, isLoading } = useAuth();
  const router = useRouter();
  const handlePress = onAvatarPress ?? (() => router.push("/profile"));
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <View style={[styles.wrap, style]}>
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel="Open profile settings"
        style={({ pressed }) => [styles.avatarBtn, pressed && { opacity: 0.8 }]}
      >
        {user?.photo ? (
          <Image source={{ uri: user.photo }} style={styles.avatarImg} />
        ) : (
          <View
            style={[
              styles.avatarImg,
              { backgroundColor: isDark ? "#444" : "#ccc" },
            ]}
          >
            <ThemedText style={styles.avatarFallback}>
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </ThemedText>
          </View>
        )}
      </Pressable>

      <Text numberOfLines={1} style={styles.title}>
        {title}
      </Text>
    </View>
  );
}

const AVATAR = 40;

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 24,
  },
  avatarBtn: {
    width: AVATAR,
    height: AVATAR,
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
    borderRadius: AVATAR / 2,
    backgroundColor: "#000",
  },
  avatarFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 25,
    fontFamily: "inter_18pt_Regular",
  },
});
