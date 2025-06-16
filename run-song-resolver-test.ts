/**
 * Simple test runner for song resolver
 * Run this file to test the song resolver functionality
 */

import {
  testSingleSong,
  testMultipleSongs,
  testWithOptions,
  testInteractive,
  benchmarkTest,
  runAllTests,
} from "./test-song-resolver";

// Simple test runner
async function main() {
  console.log("🎵 Song Resolver Test Runner");
  console.log("============================\n");

  // You can uncomment different tests to run them:

  // Test a single song
  await testSingleSong("Wonderwall", "Oasis");

  // Test multiple songs (this might take a while)
  // await testMultipleSongs();

  // Test with custom options
  // await testWithOptions();

  // Run benchmark
  // await benchmarkTest(5);

  // Run all tests (comprehensive but slow)
  // await runAllTests();
}

// Run the tests
main().catch(console.error);
