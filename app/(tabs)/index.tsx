/**
 * Home Screen - Main landing screen with test functions for search and song resolution
 * Author: Razi Berg
 */
import {
  Image,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Alert,
} from "react-native";
import { useState } from "react";

import { HelloWave } from "@/components/HelloWave";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { useTestFunctions } from "@/hooks/useTestFunctions";
import {
  spotifyAuthService,
  type SpotifyUser,
} from "@/services/spotifyAuthService";
import { lastfmService } from "@/services/lastfmService";
import { itunesService } from "@/services/itunesService";
import { deezerService } from "@/services/deezerService";
import CacheService from "@/services/cacheService";

// ======================= Constants =======================
const TEST_COLORS = {
  primary: "#007AFF",
  success: "#28A745",
  warning: "#FD7E14",
  spotify: "#1DB954",
  deezer: "#EF5466",
} as const;

const HEADER_CONFIG = {
  backgroundColor: { light: "#A1CEDC", dark: "#1D3D47" },
  image: require("@/assets/images/partial-react-logo.png"),
} as const;

const TEST_CACHE_KEY = "cache-test";

// ======================= Components =======================
const WelcomeSection = ({ user }: { user: any }) => (
  <>
    <ThemedView style={styles.titleContainer}>
      <ThemedText type="title">Welcome to Chords!</ThemedText>
      <HelloWave />
    </ThemedView>
    {user && (
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Hello, {user.name}!</ThemedText>
        <ThemedText>
          Welcome back! Your chord library and favorite songs are ready for you.
        </ThemedText>
      </ThemedView>
    )}
  </>
);

const TestButton = ({
  onPress,
  title,
  color = TEST_COLORS.primary,
}: {
  onPress: () => void;
  title: string;
  color?: string;
}) => (
  <TouchableOpacity
    style={[styles.testButton, { backgroundColor: color }]}
    onPress={onPress}
  >
    <ThemedText style={styles.testButtonText}>{title}</ThemedText>
  </TouchableOpacity>
);

const SearchTestsSection = ({
  testGetTopSearchResult,
  testComprehensiveSearch,
  testBatchSearchTopResults,
}: {
  testGetTopSearchResult: () => void;
  testComprehensiveSearch: () => void;
  testBatchSearchTopResults: () => void;
}) => (
  <ThemedView style={styles.stepContainer}>
    <ThemedText type="subtitle">🔍 Test Search Functions</ThemedText>
    <ThemedText>
      Test the new search functions. Check the console for output.
    </ThemedText>
    <TestButton
      onPress={testGetTopSearchResult}
      title="Test Top Search Result"
    />
    <TestButton
      onPress={testComprehensiveSearch}
      title="Test Comprehensive Search"
      color={TEST_COLORS.success}
    />
    <TestButton
      onPress={testBatchSearchTopResults}
      title="Test Batch Search"
      color={TEST_COLORS.warning}
    />
  </ThemedView>
);

const GettingStartedSection = () => (
  <>
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Step 1: Try it</ThemedText>
      <ThemedText>
        Edit{" "}
        <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText> to
        see changes. Press{" "}
        <ThemedText type="defaultSemiBold">
          {Platform.select({
            ios: "cmd + d",
            android: "cmd + m",
            web: "F12",
          })}
        </ThemedText>{" "}
        to open developer tools.
      </ThemedText>
    </ThemedView>

    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Step 2: Explore</ThemedText>
      <ThemedText>
        Tap the Explore tab to learn more about what's included in this starter
        app.
      </ThemedText>
    </ThemedView>

    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
      <ThemedText>
        When you're ready, run{" "}
        <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText> to
        get a fresh <ThemedText type="defaultSemiBold">app</ThemedText>{" "}
        directory. This will move the current{" "}
        <ThemedText type="defaultSemiBold">app</ThemedText> to{" "}
        <ThemedText type="defaultSemiBold">app-example</ThemedText>.
      </ThemedText>
    </ThemedView>
  </>
);

const SpotifyTestSection = () => {
  const [spotifyUser, setSpotifyUser] = useState<SpotifyUser | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSpotifyTest = async () => {
    if (isLoading) return;

    setIsLoading(true);
    try {
      const isAuth = await spotifyAuthService.isAuthenticated();

      if (!isAuth) {
        // User not logged in, start auth flow
        await spotifyAuthService.login();
      }

      // Get user info
      const user = await spotifyAuthService.getCurrentUser();
      setSpotifyUser(user);

      Alert.alert(
        "Spotify API Test Success",
        `Hello ${user.display_name || user.id}!\nEmail: ${user.email}`,
        [{ text: "OK" }]
      );
    } catch (error) {
      console.error("Spotify test failed:", error);
      Alert.alert(
        "Spotify API Test Failed",
        error instanceof Error ? error.message : "Unknown error occurred",
        [{ text: "OK" }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpotifyLogout = async () => {
    try {
      await spotifyAuthService.logout();
      setSpotifyUser(null);
      Alert.alert("Logged Out", "Successfully logged out from Spotify", [
        { text: "OK" },
      ]);
    } catch (error) {
      console.error("Logout failed:", error);
      Alert.alert("Logout Failed", "Failed to logout from Spotify", [
        { text: "OK" },
      ]);
    }
  };

  return (
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">🎵 Test Spotify API</ThemedText>
      <ThemedText>Test Spotify OAuth authentication and API access.</ThemedText>
      {spotifyUser && (
        <ThemedView style={styles.userInfo}>
          <ThemedText style={styles.userInfoText}>
            Logged in as: {spotifyUser.display_name || spotifyUser.id}
          </ThemedText>
          <ThemedText style={styles.userInfoText}>
            Email: {spotifyUser.email}
          </ThemedText>
        </ThemedView>
      )}
      <TestButton
        onPress={handleSpotifyTest}
        title={
          isLoading
            ? "Loading..."
            : spotifyUser
            ? "Test Spotify API"
            : "Login to Spotify"
        }
        color={TEST_COLORS.spotify}
      />
      {spotifyUser && (
        <TestButton
          onPress={handleSpotifyLogout}
          title="Logout from Spotify"
          color={TEST_COLORS.warning}
        />
      )}
    </ThemedView>
  );
};

const LastfmTestSection = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [similarSongs, setSimilarSongs] = useState<any[]>([]);

  const handleLastfmTest = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      // Test with a very popular song that should definitely have similar tracks
      const songs = await lastfmService.findSimilarSongs(
        "Bohemian Rhapsody",
        "Queen",
        5
      );
      setSimilarSongs(songs);

      if (songs.length > 0) {
        const songList = songs
          .map(
            (song, index) =>
              `${index + 1}. ${song.name} by ${song.artist} (${
                song.match
              }% match)`
          )
          .join("\n");
        Alert.alert(
          "Similar Songs Found!",
          `Found ${songs.length} similar songs to "Bohemian Rhapsody" by Queen:\n\n${songList}`,
          [{ text: "OK" }]
        );
      } else {
        Alert.alert("No Results", "No similar songs found.");
      }
    } catch (error) {
      console.error("Last.fm test error:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to get similar songs"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Last.fm Music Discovery</ThemedText>
      <ThemedText>Test Last.fm API for finding similar songs.</ThemedText>
      {similarSongs.length > 0 && (
        <ThemedView style={styles.userInfo}>
          <ThemedText style={styles.userInfoText}>
            Last search found {similarSongs.length} similar songs
          </ThemedText>
        </ThemedView>
      )}
      <TestButton
        onPress={handleLastfmTest}
        title={isLoading ? "Searching..." : "Find Similar Songs"}
        color={TEST_COLORS.primary}
      />
    </ThemedView>
  );
};

const ItunesTestSection = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);

  const handleItunesTest = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const songs = await itunesService.findSimilarSongs(
        "Bohemian Rhapsody",
        "Queen",
        5
      );
      setResults(songs);
      if (songs.length > 0) {
        const songList = songs
          .map(
            (song: any, index: number) =>
              `${index + 1}. ${song.trackName} by ${song.artistName}`
          )
          .join("\n");
        Alert.alert(
          "iTunes Results",
          `Top results for Bohemian Rhapsody by Queen:\n\n${songList}`,
          [{ text: "OK" }]
        );
      } else {
        Alert.alert("No Results", "No songs found.");
      }
    } catch (error) {
      console.error("iTunes test error:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to search iTunes"
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">iTunes Music Search</ThemedText>
      <ThemedText>Test iTunes API for finding songs.</ThemedText>
      {results.length > 0 && (
        <ThemedView style={styles.userInfo}>
          <ThemedText style={styles.userInfoText}>
            Last search found {results.length} songs
          </ThemedText>
        </ThemedView>
      )}
      <TestButton
        onPress={handleItunesTest}
        title={isLoading ? "Searching..." : "Search iTunes"}
        color={TEST_COLORS.success}
      />
    </ThemedView>
  );
};

const DeezerTestSection = () => {
  const [isLoading, setIsLoading] = useState(false);

  const handleDeezerTest = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const tracks = await deezerService.getSongSuggestions(
        "Perfect",
        "Ed Sheeran",
      );
      if (tracks.length > 0) {
        const list = tracks
          .map((t, i) => `${i + 1}. ${t.title} - ${t.artist.name}`)
          .join("\n");
        Alert.alert("Deezer Suggestions", list, [{ text: "OK" }]);
      } else {
        Alert.alert("No Results", "No suggestions found.");
      }
    } catch (error) {
      console.error("Deezer test error:", error);
      Alert.alert(
        "Error",
        error instanceof Error ? error.message : "Failed to fetch Deezer data",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Deezer Suggestions</ThemedText>
      <ThemedText>Find similar songs using Deezer.</ThemedText>
      <TestButton
        onPress={handleDeezerTest}
        title={isLoading ? "Loading..." : "Test Deezer"}
        color={TEST_COLORS.deezer}
      />
    </ThemedView>
  );
};

const CacheTestSection = () => {
  const handleSave = async () => {
    await CacheService.setItem(TEST_CACHE_KEY, { msg: "hello" }, 5000);
    Alert.alert("Cache Saved", "Saved item for 5 seconds");
  };

  const handleGet = async () => {
    const value = await CacheService.getItem<{ msg: string }>(TEST_CACHE_KEY);
    Alert.alert("Cache Value", value ? JSON.stringify(value) : "None");
  };

  const handleDelete = async () => {
    await CacheService.removeItem(TEST_CACHE_KEY);
    Alert.alert("Cache Deleted", "Removed cache item");
  };

  const handleClear = async () => {
    await CacheService.clear();
    Alert.alert("Cache Cleared", "Cleared all cached items");
  };

  return (
    <ThemedView style={styles.stepContainer}>
      <ThemedText type="subtitle">Cache Tests</ThemedText>
      <ThemedText>Save, fetch and clear items using CacheService.</ThemedText>
      <TestButton onPress={handleSave} title="Save to Cache" />
      <TestButton
        onPress={handleGet}
        title="Get from Cache"
        color={TEST_COLORS.success}
      />
      <TestButton
        onPress={handleDelete}
        title="Delete Cache Item"
        color={TEST_COLORS.warning}
      />
      <TestButton
        onPress={handleClear}
        title="Clear Cache"
        color={TEST_COLORS.deezer}
      />
    </ThemedView>
  );
};

// ======================= Main Component =======================
export default function HomeScreen() {
  const { user } = useAuth();
  const {
    testGetTopSearchResult,
    testComprehensiveSearch,
    testBatchSearchTopResults,
  } = useTestFunctions();

  return (
    <ParallaxScrollView
      headerBackgroundColor={HEADER_CONFIG.backgroundColor}
      headerImage={
        <Image source={HEADER_CONFIG.image} style={styles.reactLogo} />
      }
    >
      <WelcomeSection user={user} />
      <SpotifyTestSection />
      <LastfmTestSection />
      <ItunesTestSection />
      <DeezerTestSection />
      <CacheTestSection />
      <GettingStartedSection />
    </ParallaxScrollView>
  );
}

// ======================= Styles =======================

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  testButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 8,
    alignItems: "center",
  },
  testButtonText: {
    color: "white",
    fontWeight: "600" as const,
    textAlign: "center" as const,
  },
  userInfo: {
    backgroundColor: "#F0F0F0",
    padding: 12,
    borderRadius: 8,
    marginTop: 8,
  },
  userInfoText: {
    fontSize: 14,
    color: "#333",
    marginBottom: 4,
  },
});
