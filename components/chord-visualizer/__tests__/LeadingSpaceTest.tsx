/**
 * Manual test for leading space preservation in GroupVisualizationComponent
 * Author: Razi Berg
 */

import React from "react";
import { render } from "@testing-library/react-native";
import { GroupVisualizationComponent } from "../GroupVisualizationComponent";

// Mock data with a word that has a leading space
const mockProcessedGroups = [
  {
    id: 1,
    type: "word only" as const,
    wordWidth: 50,
    wordText: " hello", // Leading space here
    isWordVisible: true,
    start: 0,
    end: 5,
  },
  {
    id: 2,
    type: "word-chord" as const,
    wordWidth: 60,
    wordText: " world", // Leading space here too
    isWordVisible: true,
    start: 6,
    end: 11,
    chords: ["C"],
    chordInfo: {
      width: 30,
      centerOffset: 30,
    },
  },
];

// This component can be used to manually test leading space preservation
export function LeadingSpaceTest() {
  return (
    <GroupVisualizationComponent
      processedGroups={mockProcessedGroups}
      showDebug={true}
    />
  );
}

test("renders leading space test component", () => {
  render(<LeadingSpaceTest />);
});
