/**
 * Custom hook for test functions used in the home screen
 * Author: Razi Berg
 */
import { Alert } from "react-native";
import {
  getTopSearchResult,
  comprehensiveSearch,
  batchSearchTopResults,
} from "@/lib/search";

// ======================= Constants =======================
const TEST_SONGS = {
  hotelCalifornia: "Hotel California",
  stairwayToHeaven: "Stairway to Heaven",
  batchTestSongs: ["Wonderwall", "Hotel California", "Bohemian Rhapsody"],
} as const;

// ======================= Hook =======================
export const useTestFunctions = () => {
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
  const testComprehensiveSearch = async () => {
    console.log("🧪 Testing comprehensiveSearch...");
    try {
      const results = await comprehensiveSearch(
        TEST_SONGS.stairwayToHeaven,
        3,
        2
      );
      console.log(`✅ comprehensiveSearch found ${results.length} results:`);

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
      console.error("❌ comprehensiveSearch failed:", error);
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
    testGetTopSearchResult,
    testComprehensiveSearch,
    testBatchSearchTopResults,
  };
};
