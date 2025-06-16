import {
  Image,
  StyleSheet,
  Platform,
  TouchableOpacity,
  Alert,
} from "react-native";

import { HelloWave } from "@/components/HelloWave";
import ParallaxScrollView from "@/components/ParallaxScrollView";
import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { useAuth } from "@/contexts/AuthContext";
import { resolveSongToUG } from "@/lib/songResolver";

export default function HomeScreen() {
  const { user } = useAuth();
  const testSongResolver = async () => {
    console.log("🧪 Starting song resolver test...");
    try {
      console.log("📝 Testing with: 'Wonderwall' by 'Oasis'");

      const result = await resolveSongToUG("Wonderwall", "Oasis");

      console.log("🔍 Resolver result:", JSON.stringify(result, null, 2));

      if (result.success && result.song) {
        console.log("✅ Test successful!");
        console.log("📊 Song details:", {
          name: result.song.song_name,
          artist: result.song.artist_name,
          url: result.song.tab_url,
          votes: result.song.votes,
          type: result.song.type,
          confidence: result.confidence,
        });

        Alert.alert(
          "Test Successful! ✅",
          `Found: ${result.song.song_name} by ${
            result.song.artist_name
          }\nURL: ${result.song.tab_url}\nVotes: ${
            result.song.votes
          }\nConfidence: ${(result.confidence * 100).toFixed(1)}%`,
          [{ text: "OK" }]
        );
      } else {
        console.log("❌ Test failed:");
        console.log("Error:", result.error);
        console.log("Search query:", result.searchQuery);
        console.log("Confidence:", result.confidence);

        Alert.alert(
          "Test Failed ❌",
          result.error || "Could not find the song",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("💥 Exception in song resolver test:", error);
      console.error(
        "Error stack:",
        error instanceof Error ? error.stack : "No stack trace"
      );

      Alert.alert("Error ❌", `Test failed with error: ${error}`, [
        { text: "OK" },
      ]);
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Welcome to Chords!</ThemedText>
        <HelloWave />
      </ThemedView>
      {user && (
        <ThemedView style={styles.stepContainer}>
          <ThemedText type="subtitle">Hello, {user.name}!</ThemedText>
          <ThemedText>
            Welcome back! Your chord library and favorite songs are ready for
            you.
          </ThemedText>
        </ThemedView>
      )}

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">🧪 Test Song Resolver</ThemedText>
        <ThemedText>
          Test the new song resolver functionality that converts song metadata
          to UltimateGuitar URLs.
        </ThemedText>
        <TouchableOpacity style={styles.testButton} onPress={testSongResolver}>
          <ThemedText style={styles.testButtonText}>
            Test with "Wonderwall" by Oasis
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 1: Try it</ThemedText>
        <ThemedText>
          Edit{" "}
          <ThemedText type="defaultSemiBold">app/(tabs)/index.tsx</ThemedText>{" "}
          to see changes. Press{" "}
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
          Tap the Explore tab to learn more about what's included in this
          starter app.
        </ThemedText>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Step 3: Get a fresh start</ThemedText>
        <ThemedText>
          When you're ready, run{" "}
          <ThemedText type="defaultSemiBold">npm run reset-project</ThemedText>{" "}
          to get a fresh <ThemedText type="defaultSemiBold">app</ThemedText>{" "}
          directory. This will move the current{" "}
          <ThemedText type="defaultSemiBold">app</ThemedText> to{" "}
          <ThemedText type="defaultSemiBold">app-example</ThemedText>.
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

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
});
