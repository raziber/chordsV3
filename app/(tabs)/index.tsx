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
import {
  getTopSearchResult,
  deepSearch,
  batchSearchTopResults,
} from "@/lib/search";

export default function HomeScreen() {
  const { user } = useAuth();
  const testSongResolver = async () => {
    console.log("🧪 Testing song resolver...");
    try {
      const result = await resolveSongToUG("Wonderwall", "Oasis");

      if (result.success && result.song) {
        Alert.alert(
          "Test Successful! ✅",
          `Found: ${result.song.song_name} by ${result.song.artist_name}\n\n` +
            `Type: ${result.song.type}\n` +
            `Votes: ${result.song.votes}\n` +
            `URL: ${result.song.tab_url}`,
          [{ text: "Great!" }]
        );
      } else {
        Alert.alert(
          "Test Failed ❌",
          result.error || "Could not find the song",
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      Alert.alert("Error ❌", `Test failed with error: ${error}`, [
        { text: "OK" },
      ]);
    }
  };

  const testGetTopSearchResult = async () => {
    console.log("🧪 Testing getTopSearchResult...");
    try {
      const result = await getTopSearchResult("Hotel California");
      console.log("✅ getTopSearchResult result:", result);
      if (result) {
        console.log(`Found: ${result.song_name} by ${result.artist_name}`);
        console.log(`Type: ${result.type}, Votes: ${result.votes}`);
        console.log(`URL: ${result.tab_url}`);
      } else {
        console.log("❌ No result found");
      }
    } catch (error) {
      console.error("❌ getTopSearchResult failed:", error);
    }
  };

  const testDeepSearch = async () => {
    console.log("🧪 Testing deepSearch...");
    try {
      const results = await deepSearch("Stairway to Heaven", 3, 2);
      console.log(`✅ deepSearch found ${results.length} results:`);
      results.slice(0, 5).forEach((result, index) => {
        console.log(
          `${index + 1}. ${result.song_name} by ${result.artist_name} (${
            result.votes
          } votes)`
        );
      });
      if (results.length > 5) {
        console.log(`... and ${results.length - 5} more results`);
      }
    } catch (error) {
      console.error("❌ deepSearch failed:", error);
    }
  };

  const testBatchSearchTopResults = async () => {
    console.log("🧪 Testing batchSearchTopResults...");
    try {
      const terms = ["Wonderwall", "Hotel California", "Bohemian Rhapsody"];
      const results = await batchSearchTopResults(terms, {
        maxConcurrentSearches: 2,
      });
      console.log(`✅ batchSearchTopResults found ${results.length} results:`);
      results.forEach((result, index) => {
        console.log(
          `${index + 1}. ${result.song_name} by ${result.artist_name} (${
            result.votes
          } votes)`
        );
      });
    } catch (error) {
      console.error("❌ batchSearchTopResults failed:", error);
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
          Test the simplified song resolver with "Wonderwall" by Oasis. It will
          search Ultimate Guitar and return the highest-voted chords result.
        </ThemedText>
        <TouchableOpacity style={styles.testButton} onPress={testSongResolver}>
          <ThemedText style={styles.testButtonText}>
            Find "Wonderwall" by Oasis
          </ThemedText>
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">🔍 Test Search Functions</ThemedText>
        <ThemedText>
          Test the new search functions. Check the console for output.
        </ThemedText>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testGetTopSearchResult}
        >
          <ThemedText style={styles.testButtonText}>
            Test Top Search Result
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.testButton, { backgroundColor: "#28A745" }]}
          onPress={testDeepSearch}
        >
          <ThemedText style={styles.testButtonText}>
            Test Deep Search
          </ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.testButton, { backgroundColor: "#FD7E14" }]}
          onPress={testBatchSearchTopResults}
        >
          <ThemedText style={styles.testButtonText}>
            Test Batch Search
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
