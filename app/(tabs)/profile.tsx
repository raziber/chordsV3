import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  View,
  Image,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";

import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import CacheService from "@/services/cacheService";
import { spotifyAuthService, type SpotifyUser } from "@/services/spotifyAuthService";

export default function ProfileScreen() {
  const { user, signOut, isLoading } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isSpotifyLoggingOut, setIsSpotifyLoggingOut] = useState(false);
  const [isSpotifyLoggingIn, setIsSpotifyLoggingIn] = useState(false);
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(null);
  const colorScheme = useColorScheme();

  useEffect(() => {
    (async () => {
      try {
        const isAuth = await spotifyAuthService.isAuthenticated();
        if (isAuth) {
          const user = await spotifyAuthService.getCurrentUser();
          setSpotifyUser(user);
        }
      } catch (error) {
        console.error("Failed to load Spotify user:", error);
      }
    })();
  }, []);

  const handleSignOut = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      {
        text: "Cancel",
        style: "cancel",
      },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          try {
            setIsSigningOut(true);
            await signOut();
          } catch (error) {
            Alert.alert("Error", "Failed to sign out. Please try again.", [
              { text: "OK" },
            ]);
          } finally {
            setIsSigningOut(false);
          }
        },
      },
    ]);
  }; 

  const handleSpotifyLogout = async () => {
    try {
      setIsSpotifyLoggingOut(true);
      await spotifyAuthService.logout();
      setSpotifyUser(null);
      Alert.alert(
        "Logged Out",
        "Successfully logged out from Spotify",
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Spotify logout failed:", error);
      Alert.alert("Logout Failed", "Failed to logout from Spotify", [
        { text: "OK" },
      ]);
    } finally {
      setIsSpotifyLoggingOut(false);
    }
  };

  const handleSpotifyLogin = async () => {
    try {
      setIsSpotifyLoggingIn(true);
      const isAuth = await spotifyAuthService.isAuthenticated();
      if (!isAuth) {
        await spotifyAuthService.login();
      }
      const user = await spotifyAuthService.getCurrentUser();
      setSpotifyUser(user);
      Alert.alert(
        "Spotify Login Successful",
        `Hello ${user.display_name || user.id}!`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Spotify login failed:", error);
      Alert.alert(
        "Login Failed",
        "Failed to authenticate with Spotify",
        [{ text: "OK" }]
      );
    } finally {
      setIsSpotifyLoggingIn(false);
    }
  };

  const handleClearCache = async () => {
    Alert.alert("Clear Cache", "Remove all cached data?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Clear",
        style: "destructive",
        onPress: async () => {
          try {
            setIsClearingCache(true);
            await CacheService.clear();
            Alert.alert("Cache Cleared", "The app cache has been cleared.");
          } catch (error) {
            Alert.alert("Error", "Failed to clear cache. Please try again.");
          } finally {
            setIsClearingCache(false);
          }
        },
      },
    ]);
  };

  const isDark = colorScheme === "dark";

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#D0D0D0", dark: "#353636" }}
      headerImage={
        <View style={styles.headerContainer}>
          <View style={styles.profileImageContainer}>
            {user?.photo ? (
              <Image source={{ uri: user.photo }} style={styles.profileImage} />
            ) : (
              <View
                style={[
                  styles.profileImage,
                  { backgroundColor: isDark ? "#444" : "#ccc" },
                ]}
              >
                <ThemedText style={styles.profileImageText}>
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </ThemedText>
              </View>
            )}
          </View>
        </View>
      }
    >
      <ThemedView style={styles.container}>
        <ThemedView style={styles.profileInfo}>
          <ThemedText type="title" style={styles.userName}>
            {user?.name || "Unknown User"}
          </ThemedText>
          <ThemedText style={styles.userEmail}>{user?.email}</ThemedText>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Account Settings
          </ThemedText>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature will be available in a future update."
              )
            }
          >
            <ThemedText style={styles.settingText}>Manage Playlists</ThemedText>
            <ThemedText style={styles.settingArrow}>→</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature will be available in a future update."
              )
            }
          >
            <ThemedText style={styles.settingText}>Privacy Settings</ThemedText>
            <ThemedText style={styles.settingArrow}>→</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature will be available in a future update."
              )
            }
          >
            <ThemedText style={styles.settingText}>Notifications</ThemedText>
            <ThemedText style={styles.settingArrow}>→</ThemedText>
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Support
          </ThemedText>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature will be available in a future update."
              )
            }
          >
            <ThemedText style={styles.settingText}>Help & Support</ThemedText>
            <ThemedText style={styles.settingArrow}>→</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={() =>
              Alert.alert(
                "Coming Soon",
                "This feature will be available in a future update."
              )
            }
          >
            <ThemedText style={styles.settingText}>About</ThemedText>
            <ThemedText style={styles.settingArrow}>→</ThemedText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.settingItem,
              { borderBottomColor: isDark ? "#444" : "#e0e0e0" },
            ]}
            onPress={handleClearCache}
            disabled={isClearingCache}
          >
            {isClearingCache ? (
              <ActivityIndicator size="small" />
            ) : (
              <>
                <ThemedText style={styles.settingText}>Clear Cache</ThemedText>
                <ThemedText style={styles.settingArrow}>→</ThemedText>
              </>
            )}
          </TouchableOpacity>
        </ThemedView>

        <ThemedView style={styles.section}>
          <ThemedText type="subtitle" style={styles.sectionTitle}>
            Spotify
          </ThemedText>
          {spotifyUser && (
            <ThemedView style={styles.spotifyUserInfo}>
              <ThemedText style={styles.spotifyUserInfoText}>
                Logged in as: {spotifyUser.display_name || spotifyUser.id}
              </ThemedText>
              <ThemedText style={styles.spotifyUserInfoText}>
                Email: {spotifyUser.email}
              </ThemedText>
            </ThemedView>
          )}
          <TouchableOpacity
            style={[
              styles.spotifyLogoutButton,
              { opacity: isSpotifyLoggingIn ? 0.6 : 1 },
            ]}
            onPress={handleSpotifyLogin}
            disabled={isSpotifyLoggingIn}
          >
            {isSpotifyLoggingIn ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <ThemedText style={styles.signOutText}>
                {spotifyUser ? "Reconnect Spotify" : "Login to Spotify"}
              </ThemedText>
            )}
          </TouchableOpacity>
          {spotifyUser && (
            <TouchableOpacity
              style={[
                styles.spotifyLogoutButton,
                { opacity: isSpotifyLoggingOut ? 0.6 : 1 },
              ]}
              onPress={handleSpotifyLogout}
              disabled={isSpotifyLoggingOut}
            >
              {isSpotifyLoggingOut ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <ThemedText style={styles.signOutText}>
                  Logout from Spotify
                </ThemedText>
              )}
            </TouchableOpacity>
          )}
        </ThemedView>

        <ThemedView style={styles.signOutSection}>
          <TouchableOpacity
            style={[
              styles.signOutButton,
              { opacity: isSigningOut || isLoading ? 0.6 : 1 },
            ]}
            onPress={handleSignOut}
            disabled={isSigningOut || isLoading}
          >
            {isSigningOut ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <ThemedText style={styles.signOutText}>Sign Out</ThemedText>
            )}
          </TouchableOpacity>
        </ThemedView>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const PROFILE_IMAGE_SIZE = 120;
const PROFILE_IMAGE_RADIUS = 20;
const PROFILE_IMAGE_BORDER_WIDTH = 1;
const PROFILE_IMAGE_BORDER_COLOR = "#aaa";

const styles = StyleSheet.create({
  headerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
  },
  profileImageContainer: {
    alignItems: "center",
  },
  profileImage: {
    width: PROFILE_IMAGE_SIZE,
    height: PROFILE_IMAGE_SIZE,
    borderRadius: PROFILE_IMAGE_RADIUS,
    borderWidth: PROFILE_IMAGE_BORDER_WIDTH,
    borderColor: PROFILE_IMAGE_BORDER_COLOR,
    justifyContent: "center",
    alignItems: "center",
  },
  profileImageText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
  },
  container: {
    flex: 1,
  },
  profileInfo: {
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 16,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 4,
    textAlign: "center",
  },
  userEmail: {
    fontSize: 16,
    opacity: 0.7,
    textAlign: "center",
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  settingItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
  },
  settingText: {
    fontSize: 16,
  },
  settingArrow: {
    fontSize: 16,
    opacity: 0.5,
  },
  signOutSection: {
    marginTop: 40,
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  spotifyLogoutButton: {
    backgroundColor: "#1DB954",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
    marginBottom: 12,
  },
  spotifyUserInfo: {
    backgroundColor: "#F0F0F0",
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  spotifyUserInfoText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
  signOutButton: {
    backgroundColor: "#ff4444",
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 48,
  },
  signOutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
