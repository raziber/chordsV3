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
import { ChartTile } from "@/components/ChartTile";
import { CHART_TILE_GAP } from "@/constants/homeScreenConstants";
import { useAuth } from "@/contexts/AuthContext";
import { useTestFunctions } from "@/hooks/useTestFunctions";
import {
  spotifyAuthService,
  type SpotifyUser,
} from "@/services/spotifyAuthService";
import { itunesService } from "@/services/itunesService";
import { router } from "expo-router";

// ======================= Constants =======================
const TEST_COLORS = {
  primary: "#007AFF",
  success: "#28A745",
  warning: "#FD7E14",
  spotify: "#1DB954",
} as const;

const HEADER_CONFIG = {
  backgroundColor: { light: "#A1CEDC", dark: "#1D3D47" },
  image: require("@/assets/images/partial-react-logo.png"),
} as const;

const CHART_COLORS = [
  "#6A5ACD",
  "#FF4500",
  "#2E8B57",
  "#008B8B",
  "#FF69B4",
  "#40E0D0",
  "#1E90FF",
  "#FFD700",
  "#DB7093",
  "#32CD32",
  "#4682B4",
  "#DAA520",
  "#FF6347",
  "#8A2BE2",
  "#F4A460",
  "#7B68EE",
] as const;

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

const ChartButton = ({
  title,
  tag,
  color = TEST_COLORS.primary,
}: {
  title: string;
  tag?: string;
  color?: string;
}) => (
  <ChartTile
    title={title}
    tag={tag}
    color={color}
    image={require("@/assets/images/react-logo.png")}
  />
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

const CHARTS = [
  { title: "Top 50 Global - Last.fm", tag: undefined },
  { title: "Top 50 Rock - Last.fm", tag: "rock" },
  { title: "Top 50 Acoustic - Last.fm", tag: "acoustic" },
  { title: "Top 50 Hip-Hop - Last.fm", tag: "hip-hop" },
  { title: "Top 50 Jazz - Last.fm", tag: "jazz" },
  { title: "Top 50 Reggae - Last.fm", tag: "reggae" },
  { title: "Top 50 RnB - Last.fm", tag: "rnb" },
  { title: "Top 50 Country - Last.fm", tag: "country" },
  { title: "Top 50 80s - Last.fm", tag: "80s" },
  { title: "Top 50 British - Last.fm", tag: "british" },
  { title: "Top 50 Dance - Last.fm", tag: "dance" },
  { title: "Top 50 Indie - Last.fm", tag: "indie" },
  { title: "Top 50 Punk - Last.fm", tag: "punk" },
  { title: "Top 50 Blues - Last.fm", tag: "blues" },
  { title: "Top 50 Alternative - Last.fm", tag: "alternative" },
  { title: "Top 50 Rap - Last.fm", tag: "rap" },
] as const;

const ChartsSection = () => (
  <ThemedView style={styles.chartsContainer}>
    <ThemedText type="subtitle">Top Charts</ThemedText>
    {CHARTS.map((chart, idx) => (
      <ChartButton
        key={`chart-${idx}`}
        title={chart.title}
        tag={chart.tag}
        color={CHART_COLORS[idx % CHART_COLORS.length]}
      />
    ))}
  </ThemedView>
);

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
      <ChartsSection />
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
  chartsContainer: {
    gap: CHART_TILE_GAP,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-start",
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
