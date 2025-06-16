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
import { resolveSongToUG, SongResolver } from "@/lib/songResolver";

export default function HomeScreen() {
  const { user } = useAuth();
  const testSongResolver = async () => {
    console.log("🧪 Starting song resolver test...");
    try {
      console.log("📝 Testing with: 'Wonderwall' by 'Oasis'");

      // First test - should hit network
      console.log("🔄 First test (should hit network):");
      const startTime1 = Date.now();
      const result1 = await resolveSongToUG("Wonderwall", "Oasis");
      const time1 = Date.now() - startTime1;
      console.log(`⏱️ First request took: ${time1}ms`);

      // Second test - should hit cache
      console.log("🔄 Second test (should hit cache):");
      const startTime2 = Date.now();
      const result2 = await resolveSongToUG("Wonderwall", "Oasis");
      const time2 = Date.now() - startTime2;
      console.log(`⏱️ Second request took: ${time2}ms`);

      const speedup =
        time1 > 0 ? Math.round(((time1 - time2) / time1) * 100) : 0;
      console.log(`🚀 Cache speedup: ${speedup}% (${time1 - time2}ms saved)`);

      console.log("🔍 Resolver result:", JSON.stringify(result2, null, 2));

      if (result2.success && result2.song) {
        console.log("✅ Test successful!");
        console.log("📊 Song details:", {
          name: result2.song.song_name,
          artist: result2.song.artist_name,
          url: result2.song.tab_url,
          votes: result2.song.votes,
          type: result2.song.type,
          confidence: result2.confidence,
        });

        Alert.alert(
          "Test Successful! ✅",
          `Found: ${result2.song.song_name} by ${
            result2.song.artist_name
          }\nFirst request: ${time1}ms\nSecond request: ${time2}ms\nSpeedup: ${speedup}%\nConfidence: ${(
            result2.confidence * 100
          ).toFixed(1)}%`,
          [{ text: "OK" }]
        );
      } else {
        console.log("❌ Test failed:");
        console.log("Error:", result2.error);
        console.log("Search query:", result2.searchQuery);
        console.log("Confidence:", result2.confidence);

        Alert.alert(
          "Test Failed ❌",
          result2.error || "Could not find the song",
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

  // Test function for batch song resolver
  const testBatchResolver = async () => {
    console.log("🚀 Starting batch resolver test...");

    // Test playlist songs (realistic scenario)
    const playlistSongs = [
      { songName: "Wonderwall", artistName: "Oasis" },
      { songName: "Sweet Child O Mine", artistName: "Guns N' Roses" },
      { songName: "Hotel California", artistName: "Eagles" },
      { songName: "Stairway to Heaven", artistName: "Led Zeppelin" },
      { songName: "Bohemian Rhapsody", artistName: "Queen" },
      { songName: "Smells Like Teen Spirit", artistName: "Nirvana" },
      { songName: "Imagine", artistName: "John Lennon" },
      { songName: "Hey Jude", artistName: "The Beatles" },
    ];

    try {
      Alert.alert(
        "🎵 Batch Test Started",
        `Testing ${playlistSongs.length} songs in parallel...`,
        [{ text: "OK" }]
      );

      // Test batch resolution
      const batchResult = await SongResolver.resolveBatch(playlistSongs, {
        maxConcurrent: 3, // Conservative for demo
        timeoutMs: 8000,
        retryFailures: true,
      });

      console.log("📊 Batch resolution results:", batchResult);

      // Test playlist helper method
      const playlistResults = await SongResolver.resolveForPlaylist(
        playlistSongs,
        {
          maxConcurrent: 3,
          requireHighConfidence: true,
        }
      );

      console.log("🎼 Playlist-ready results:", playlistResults);

      Alert.alert(
        "✅ Batch Test Complete!",
        `Results:\n` +
          `• Songs: ${playlistSongs.length}\n` +
          `• Success: ${batchResult.successCount}\n` +
          `• Failed: ${batchResult.failureCount}\n` +
          `• Total Time: ${batchResult.totalTime}ms\n` +
          `• Avg/Song: ${batchResult.averageTimePerSong.toFixed(0)}ms\n` +
          `• High Confidence: ${playlistResults.length}\n\n` +
          `This is much faster than ${playlistSongs.length} sequential requests!`,
        [{ text: "Great!" }]
      );
    } catch (error) {
      console.error("💥 Exception in batch resolver test:", error);
      Alert.alert("Error ❌", `Batch test failed: ${error}`, [{ text: "OK" }]);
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
        <ThemedText type="subtitle">🧪 Test Song Resolver + Cache</ThemedText>
        <ThemedText>
          Test the song resolver and caching performance. The second request
          should be much faster!
        </ThemedText>
        <TouchableOpacity style={styles.testButton} onPress={testSongResolver}>
          <ThemedText style={styles.testButtonText}>
            Test Cache Performance (2 requests)
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">🎵 Test Batch Resolver</ThemedText>
        <ThemedText>
          Test the batch song resolver performance. This tests resolving
          multiple songs in parallel.
        </ThemedText>
        <TouchableOpacity style={styles.testButton} onPress={testBatchResolver}>
          <ThemedText style={styles.testButtonText}>
            Test Batch Resolver (8 songs)
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">
          🎼 Test Batch Resolver (Playlist Mode)
        </ThemedText>
        <ThemedText>
          Test resolving multiple songs in parallel - perfect for playlist
          generation! This demonstrates the real power for your use case.
        </ThemedText>
        <TouchableOpacity style={styles.testButton} onPress={testBatchResolver}>
          <ThemedText style={styles.testButtonText}>
            Test Batch Resolver (8 songs in parallel)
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
