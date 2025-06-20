/**
 * Custom hook for test functions used in the home screen
 * Author: Razi Berg
 */
import { Alert } from "react-native";
import { resolveSongToUG } from "@/lib/songResolver";
import {
  getTopSearchResult,
  deepSearch,
  batchSearchTopResults,
} from "@/lib/search";

// ======================= Constants =======================
const TEST_SONGS = {
  wonderwall: { title: "Wonderwall", artist: "Oasis" },
  hotelCalifornia: "Hotel California",
  stairwayToHeaven: "Stairway to Heaven",
  batchTestSongs: ["Wonderwall", "Hotel California", "Bohemian Rhapsody"],
} as const;

// ======================= Hook =======================
export const useTestFunctions = () => {
  const testSongResolver = async () => {
    console.log("🧪 Testing song resolver...");
    try {
      const { title, artist } = TEST_SONGS.wonderwall;
      const result = await resolveSongToUG(title, artist);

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
      const result = await getTopSearchResult(TEST_SONGS.hotelCalifornia);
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
      const results = await deepSearch(TEST_SONGS.stairwayToHeaven, 3, 2);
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
      const results = await batchSearchTopResults(
        [...TEST_SONGS.batchTestSongs],
        {
          maxConcurrentSearches: 2,
        }
      );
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

  return {
    testSongResolver,
    testGetTopSearchResult,
    testDeepSearch,
    testBatchSearchTopResults,
  };
};
