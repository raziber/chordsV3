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
import SpotifyAuthModal from "@/components/modals/SpotifyAuthModal";
import DesignSettingsModal from "@/components/modals/DesignSettingsModal";
import { useAuth } from "@/contexts/AuthContext";
import { useColorScheme } from "@/hooks/useColorScheme";
import CacheService from "@/services/cacheService";
import {
  spotifyAuthService,
  type SpotifyUser,
} from "@/services/spotifyAuthService";
import ScreenShell from "@/components/ui/ScreenShell";
import HeaderLeading from "@/components/HeaderLeading";
import { MenuItem } from "@/components/ui/MenuItem";
import { Ionicons } from "@expo/vector-icons";
import {
  Bell,
  SpeakerHigh,
  User,
  Devices,
  MonitorPlay,
  ArrowCircleDown,
  Faders,
  Info,
  FileX,
} from "phosphor-react-native";

export default function ProfileScreen() {
  const { user, signOut, isLoading } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [isClearingCache, setIsClearingCache] = useState(false);
  const [isSpotifyLoggingOut, setIsSpotifyLoggingOut] = useState(false);
  const [isSpotifyLoggingIn, setIsSpotifyLoggingIn] = useState(false);
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(null);
  const [isSpotifyModalVisible, setIsSpotifyModalVisible] = useState(false);
  const [isDesignModalVisible, setIsDesignModalVisible] = useState(false);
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
      Alert.alert("Logged Out", "Successfully logged out from Spotify", [
        { text: "OK" },
      ]);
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
      Alert.alert("Login Failed", "Failed to authenticate with Spotify", [
        { text: "OK" },
      ]);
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
    <ScreenShell scroll={true}>
      <HeaderLeading title="Profile" />
      <ThemedView style={styles.container}>
        <MenuItem
          title="Account"
          badges={["Username", "Billing"]}
          icon={<User {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="Content and display"
          badges={["Canvas", "App language"]}
          icon={<MonitorPlay {...menuIconStyle} />}
          onPress={() => setIsDesignModalVisible(true)}
        />
        <MenuItem
          title="Playback"
          badges={["Gapless playback", "Autoplay"]}
          icon={<SpeakerHigh {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="Notifications"
          badges={["Push", "Email"]}
          icon={<Bell {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="Apps and devices"
          badges={["Google maps", "Spotify Connect control"]}
          icon={<Devices {...menuIconStyle} />}
          onPress={() => setIsSpotifyModalVisible(true)}
        />
        <MenuItem
          title="Data saving and offline"
          badges={["Data saver", "Offline mode"]}
          icon={<ArrowCircleDown {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="Media quality"
          badges={["WiFi streaming quality", "Cellular streaming quality"]}
          icon={<Faders {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="About and support"
          badges={["Version", "Privacy policy"]}
          icon={<Info {...menuIconStyle} />}
          onPress={() => {}}
        />
        <MenuItem
          title="Clear cache"
          badges={["This clears the cache", "Nothing else"]}
          icon={<FileX {...menuIconStyle} />}
          onPress={handleClearCache}
        />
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
      <SpotifyAuthModal
        visible={isSpotifyModalVisible}
        onClose={() => setIsSpotifyModalVisible(false)}
        onLogin={handleSpotifyLogin}
        onLogout={handleSpotifyLogout}
        isLoggingIn={isSpotifyLoggingIn}
        isLoggingOut={isSpotifyLoggingOut}
        user={spotifyUser}
      />
      <DesignSettingsModal
        visible={isDesignModalVisible}
        onClose={() => setIsDesignModalVisible(false)}
      />
    </ScreenShell>
  );
}

const PROFILE_IMAGE_SIZE = 120;
const PROFILE_IMAGE_RADIUS = 20;
const PROFILE_IMAGE_BORDER_WIDTH = 1;
const PROFILE_IMAGE_BORDER_COLOR = "#aaa";

// ======================= Icon Styles =======================
const menuIconStyle = {
  size: 28,
  color: "#EBEBEB",
  weight: "regular" as const,
};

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
    marginTop: 20,
    flex: 1,
    gap: 20,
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
    alignItems: "center",
  },
  signOutButton: {
    backgroundColor: "#FF5A00",
    paddingVertical: 6,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
  },
  signOutText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_18pt-Light",
  },
});
