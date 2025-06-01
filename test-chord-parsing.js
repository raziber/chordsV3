const { parseTabData } = require("./lib/search/parseTabData.ts");
const testData = require("./references/json_tab_test.json");

console.log("Testing chord shape extraction...");

// Test parsing
const result = parseTabData(testData);

if (result && result.chordShapes) {
  console.log("✅ Chord shapes extracted successfully!");
  console.log("Available chords:", Object.keys(result.chordShapes));

  // Show example chord shape
  const gChord = result.chordShapes["G"];
  if (gChord && gChord.length > 0) {
    console.log("\nExample G chord shape:");
    console.log("ID:", gChord[0].id);
    console.log("Frets:", gChord[0].frets);
    console.log("Fingers:", gChord[0].fingers);
    console.log("Type:", gChord[0].type);
    console.log("Total shapes for G:", gChord.length);
  }
} else {
  console.log("❌ No chord shapes found");
}

console.log("\nParsing test complete.");
