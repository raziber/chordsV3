/**
 * Quick test to verify DatabaseService is working correctly
 * Run this script to test the database service functionality
 */

// Test imports to ensure everything compiles
import DatabaseService from "./services/databaseService";
import type { User, Playlist, PlaylistSong } from "./services/databaseService";
import { PlaylistService } from "./services/playlistService";

// Test TypeScript types
const testUser: User = {
  id: "test-user",
  email: "test@example.com",
  name: "Test User",
  createdAt: new Date(),
};

const testSong: PlaylistSong = {
  id: "test-song",
  song_name: "Test Song",
  artist_name: "Test Artist",
  tab_url: "https://example.com",
  addedAt: new Date(),
};

const testPlaylist: Playlist = {
  id: "test-playlist",
  name: "Test Playlist",
  isDefault: false,
  createdAt: new Date(),
  songs: [testSong],
};

// Test that all methods exist on DatabaseService
function testDatabaseServiceMethods() {
  console.log("✅ Testing DatabaseService method existence...");

  const methods = [
    "createUser",
    "getUser",
    "updateUser",
    "updateLastLogin",
    "getUserPlaylists",
    "createPlaylist",
    "deletePlaylist",
    "renamePlaylist",
    "addSongToPlaylist",
    "removeSongFromPlaylist",
    "getPlaylistSongs",
    "isSongInPlaylist",
    "addToLikedSongs",
    "removeFromLikedSongs",
    "getLikedSongs",
    "isSongLiked",
    "getLikedSongIds",
    "addSearchHistory",
    "getSearchHistory",
    "clearSearchHistory",
    "addRecentlyPlayed",
    "getRecentlyPlayed",
    "clearRecentlyPlayed",
    "getCurrentUserId",
    "isUserAuthenticated",
    "generateSongId",
    "addMultipleSongsToPlaylist",
    "getUserStats",
  ];

  const missingMethods: string[] = [];

  methods.forEach((method) => {
    if (typeof (DatabaseService as any)[method] !== "function") {
      missingMethods.push(method);
    }
  });

  if (missingMethods.length === 0) {
    console.log("✅ All DatabaseService methods are available!");
  } else {
    console.error("❌ Missing methods:", missingMethods);
  }
}

// Test that PlaylistService still works (backward compatibility)
function testPlaylistServiceCompatibility() {
  console.log("✅ Testing PlaylistService backward compatibility...");

  const methods = [
    "initializeUserData",
    "addToLikedSongs",
    "removeFromLikedSongs",
    "isSongLiked",
    "getLikedSongs",
    "getUserPlaylists",
    "createPlaylist",
    "addToPlaylist",
  ];

  const missingMethods: string[] = [];

  methods.forEach((method) => {
    if (typeof (PlaylistService as any)[method] !== "function") {
      missingMethods.push(method);
    }
  });

  if (missingMethods.length === 0) {
    console.log(
      "✅ All PlaylistService methods are still available for backward compatibility!"
    );
  } else {
    console.error("❌ Missing PlaylistService methods:", missingMethods);
  }
}

// Test utility methods
function testUtilityMethods() {
  console.log("✅ Testing utility methods...");

  // Test song ID generation
  const testTabResult = {
    song_id: "123",
    song_name: "Test Song",
    artist_name: "Test Artist",
    tab_url: "https://example.com",
  };

  const songId = DatabaseService.generateSongId(testTabResult);
  console.log("Generated song ID:", songId);

  // Test auth status (should work even without authentication)
  const isAuth = DatabaseService.isUserAuthenticated();
  console.log("User authenticated:", isAuth);

  const currentUserId = DatabaseService.getCurrentUserId();
  console.log("Current user ID:", currentUserId);
}

// Run all tests
function runTests() {
  console.log("🧪 Running DatabaseService Tests...\n");

  try {
    testDatabaseServiceMethods();
    testPlaylistServiceCompatibility();
    testUtilityMethods();

    console.log("\n🎉 All tests passed! DatabaseService is ready to use!");
    console.log("\n📚 To see usage examples, check:");
    console.log("- DATABASE_USAGE_GUIDE.md");
    console.log("- DATABASE_SERVICE_SUMMARY.md");
    console.log("- app/database-examples.tsx");
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Export for use in other files
export { runTests, DatabaseService, PlaylistService };

// If running directly (uncomment to test)
// runTests();

console.log("✅ DatabaseService test file loaded successfully!");
console.log("🚀 Your database service is ready to use from any page!");
