/**
 * Song Resolver Test Utility
 *
 * This file provides functions to test the song resolver functionality
 * with various test cases and scenarios.
 */

import {
  SongResolver,
  resolveSongToUG,
  resolveSongsToUG,
  SongMetadata,
  UGSongMatch,
} from "./lib/songResolver";

// ========================================
// TEST DATA
// ========================================

const TEST_SONGS: SongMetadata[] = [
  // Popular songs that should have good matches
  {
    songName: "Wonderwall",
    artistName: "Oasis",
  },
  {
    songName: "Hotel California",
    artistName: "Eagles",
  },
  {
    songName: "Bohemian Rhapsody",
    artistName: "Queen",
  },
  {
    songName: "Stairway to Heaven",
    artistName: "Led Zeppelin",
  },
  // Songs with potential matching issues
  {
    songName: "Don't Stop Believin'", // Apostrophe
    artistName: "Journey",
  },
  {
    songName: "Smells Like Teen Spirit",
    artistName: "Nirvana",
  },
  // Songs with featuring artists
  {
    songName: "Sicko Mode",
    artistName: "Travis Scott ft. Drake",
  },
  // Less common songs
  {
    songName: "Black",
    artistName: "Pearl Jam",
  },
  // Potentially problematic cases
  {
    songName: "Mr. Brightside",
    artistName: "The Killers",
  },
  {
    songName: "Sweet Child O' Mine",
    artistName: "Guns N' Roses",
  },
];

// ========================================
// TEST FUNCTIONS
// ========================================

/**
 * Test a single song resolution
 */
export async function testSingleSong(
  songName: string,
  artistName: string
): Promise<void> {
  console.log(`\n🎵 Testing: "${songName}" by ${artistName}`);
  console.log("=".repeat(50));

  try {
    const startTime = Date.now();
    const result = await resolveSongToUG(songName, artistName);
    const duration = Date.now() - startTime;

    console.log(`⏱️  Duration: ${duration}ms`);
    console.log(`✅ Success: ${result.success}`);
    console.log(`🎯 Confidence: ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`🔍 Search Query: "${result.searchQuery}"`);

    if (result.success && result.song) {
      console.log(`\n📋 Match Details:`);
      console.log(`   Song: ${result.song.song_name}`);
      console.log(`   Artist: ${result.song.artist_name}`);
      console.log(`   URL: ${result.song.tab_url}`);
      console.log(`   Votes: ${result.song.votes}`);
      console.log(`   Type: ${result.song.type}`);
      if (result.alternativeMatches && result.alternativeMatches.length > 0) {
        console.log(
          `\n🔄 Alternative Matches (${result.alternativeMatches.length}):`
        );
        result.alternativeMatches.forEach((alt, index) => {
          if (alt) {
            console.log(
              `   ${index + 1}. ${alt.song_name} by ${alt.artist_name} (${
                alt.votes
              } votes)`
            );
          }
        });
      }
    } else {
      console.log(`❌ Error: ${result.error}`);
    }
  } catch (error) {
    console.log(
      `💥 Exception: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Test multiple songs with summary statistics
 */
export async function testMultipleSongs(
  songs: SongMetadata[] = TEST_SONGS
): Promise<void> {
  console.log(`\n🎼 Testing ${songs.length} songs...`);
  console.log("=".repeat(60));

  const startTime = Date.now();
  const results = await resolveSongsToUG(songs);
  const totalDuration = Date.now() - startTime;

  // Calculate statistics
  const successful = results.filter((r) => r.success);
  const highConfidence = results.filter((r) => r.confidence >= 0.8);
  const mediumConfidence = results.filter(
    (r) => r.confidence >= 0.5 && r.confidence < 0.8
  );
  const lowConfidence = results.filter(
    (r) => r.confidence > 0 && r.confidence < 0.5
  );
  const failed = results.filter((r) => !r.success);

  console.log(`\n📊 SUMMARY STATISTICS`);
  console.log(
    `Total Duration: ${totalDuration}ms (avg: ${(
      totalDuration / songs.length
    ).toFixed(0)}ms per song)`
  );
  console.log(
    `Success Rate: ${successful.length}/${songs.length} (${(
      (successful.length / songs.length) *
      100
    ).toFixed(1)}%)`
  );
  console.log(`High Confidence (≥80%): ${highConfidence.length} songs`);
  console.log(`Medium Confidence (50-79%): ${mediumConfidence.length} songs`);
  console.log(`Low Confidence (<50%): ${lowConfidence.length} songs`);
  console.log(`Failed: ${failed.length} songs`);

  console.log(`\n✅ SUCCESSFUL MATCHES:`);
  successful.forEach((result, index) => {
    const originalSong = songs[results.indexOf(result)];
    console.log(
      `${index + 1}. "${originalSong.songName}" by ${originalSong.artistName}`
    );
    console.log(
      `   → ${result.song?.song_name} by ${result.song?.artist_name} (${(
        result.confidence * 100
      ).toFixed(1)}% confidence)`
    );
    console.log(`   🔗 ${result.song?.tab_url}`);
    console.log("");
  });

  if (failed.length > 0) {
    console.log(`\n❌ FAILED MATCHES:`);
    failed.forEach((result, index) => {
      const originalSong = songs[results.indexOf(result)];
      console.log(
        `${index + 1}. "${originalSong.songName}" by ${originalSong.artistName}`
      );
      console.log(`   Error: ${result.error}`);
      console.log(`   Query: "${result.searchQuery}"`);
      console.log("");
    });
  }
}

/**
 * Test with custom options
 */
export async function testWithOptions(): Promise<void> {
  console.log(`\n⚙️  Testing with custom options...`);
  console.log("=".repeat(50));

  const testSong = { songName: "Wonderwall", artistName: "Oasis" };

  // Test with exact match only
  console.log(`\n🎯 Testing exact match only:`);
  const exactResult = await resolveSongToUG(
    testSong.songName,
    testSong.artistName,
    {
      exactMatch: true,
      minVotes: 50,
    }
  );
  console.log(`Confidence: ${(exactResult.confidence * 100).toFixed(1)}%`);
  console.log(`Success: ${exactResult.success}`);

  // Test with minimum votes
  console.log(`\n📊 Testing minimum votes (100+):`);
  const highVotesResult = await resolveSongToUG(
    testSong.songName,
    testSong.artistName,
    {
      minVotes: 100,
      maxAlternatives: 5,
    }
  );
  console.log(`Votes: ${highVotesResult.song?.votes || 0}`);
  console.log(
    `Alternatives: ${highVotesResult.alternativeMatches?.length || 0}`
  );

  // Test with preferred types
  console.log(`\n🎸 Testing preferred types (Chords only):`);
  const chordsOnlyResult = await resolveSongToUG(
    testSong.songName,
    testSong.artistName,
    {
      preferredTypes: ["Chords"],
    }
  );
  console.log(`Type: ${chordsOnlyResult.song?.type || "N/A"}`);
}

/**
 * Interactive test function for manual testing
 */
export async function testInteractive(
  songName?: string,
  artistName?: string
): Promise<UGSongMatch | null> {
  if (!songName || !artistName) {
    console.log(`\n🎯 Interactive Test Mode`);
    console.log(`Usage: testInteractive("Song Name", "Artist Name")`);
    console.log(`\nExample: testInteractive("Wonderwall", "Oasis")`);
    return null;
  }

  const result = await resolveSongToUG(songName, artistName);

  console.log(`\n🎵 Resolution Result for "${songName}" by ${artistName}:`);
  console.log(JSON.stringify(result, null, 2));

  return result;
}

/**
 * Benchmark test to measure performance
 */
export async function benchmarkTest(iterations: number = 10): Promise<void> {
  console.log(`\n⏱️  Running benchmark test (${iterations} iterations)...`);
  console.log("=".repeat(50));

  const testSong = { songName: "Wonderwall", artistName: "Oasis" };
  const times: number[] = [];

  for (let i = 0; i < iterations; i++) {
    const startTime = Date.now();
    await resolveSongToUG(testSong.songName, testSong.artistName);
    const duration = Date.now() - startTime;
    times.push(duration);

    console.log(`Iteration ${i + 1}: ${duration}ms`);

    // Small delay to avoid rate limiting
    await new Promise((resolve) => setTimeout(resolve, 200));
  }

  const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
  const minTime = Math.min(...times);
  const maxTime = Math.max(...times);

  console.log(`\n📊 Benchmark Results:`);
  console.log(`Average: ${avgTime.toFixed(1)}ms`);
  console.log(`Min: ${minTime}ms`);
  console.log(`Max: ${maxTime}ms`);
  console.log(`Total: ${times.reduce((a, b) => a + b, 0)}ms`);
}

// ========================================
// MAIN TEST RUNNER
// ========================================

/**
 * Run all tests
 */
export async function runAllTests(): Promise<void> {
  console.log(`🧪 SONG RESOLVER TEST SUITE`);
  console.log(`Started at: ${new Date().toISOString()}`);
  console.log("=".repeat(60));

  try {
    // Test single song
    await testSingleSong("Wonderwall", "Oasis");

    // Test multiple songs
    await testMultipleSongs();

    // Test with options
    await testWithOptions();

    console.log(`\n✅ All tests completed successfully!`);
  } catch (error) {
    console.log(`\n❌ Test suite failed:`);
    console.log(error instanceof Error ? error.message : "Unknown error");
  }
  console.log(`\nFinished at: ${new Date().toISOString()}`);
}
