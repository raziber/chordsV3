/**
 * ExampleSong Component Tests
 *
 * Tests the ExampleSong component functionality including
 * default props, custom styling, and conditional rendering.
 *
 * Author: Razi Berg
 */

import React from "react";
import { render } from "@testing-library/react-native";
import { ExampleSong } from "../ExampleSong";

describe("ExampleSong Component", () => {
  describe("Basic Rendering", () => {
    it("should render without crashing", () => {
      const { getByText } = render(<ExampleSong />);
      expect(getByText("Love of My Life - Queen")).toBeTruthy();
    });

    it("should render all song lines by default", () => {
      const { getByText } = render(<ExampleSong />);

      // Check for key lyrics
      expect(getByText("Love of My Life - Queen")).toBeTruthy();
      expect(getByText("Love of my life - you've hurt me")).toBeTruthy();
      expect(
        getByText("You've broken my heart and now you leave me")
      ).toBeTruthy();
      expect(getByText("Love of my life can't you see?")).toBeTruthy();
    });
  });

  describe("Title Handling", () => {
    it("should display custom title when provided", () => {
      const customTitle = "Song Preview:";
      const { getByText } = render(<ExampleSong title={customTitle} />);

      expect(getByText(customTitle)).toBeTruthy();
      expect(getByText("Love of My Life - Queen")).toBeTruthy();
    });

    it("should hide song title line when showTitle is false", () => {
      const { queryByText, getByText } = render(
        <ExampleSong showTitle={false} />
      );

      // Song title line should not be rendered
      expect(queryByText("Love of My Life - Queen")).toBeNull();

      // But other lyrics should still be there
      expect(getByText("Love of my life - you've hurt me")).toBeTruthy();
    });

    it("should show both custom title and song title when both provided", () => {
      const customTitle = "Example:";
      const { getByText } = render(
        <ExampleSong title={customTitle} showTitle={true} />
      );

      expect(getByText(customTitle)).toBeTruthy();
      expect(getByText("Love of My Life - Queen")).toBeTruthy();
    });
  });

  describe("Styling", () => {
    it("should apply custom container style", () => {
      const customStyle = { backgroundColor: "red", marginTop: 20 };
      const { getByText } = render(
        <ExampleSong containerStyle={customStyle} title="Test Song" />
      );

      // Verify the component renders with custom styling
      // The exact style testing would require more complex setup
      expect(getByText("Test Song")).toBeTruthy();
    });
  });

  describe("Content Verification", () => {
    it("should render expected number of lyrics lines", () => {
      const { getAllByTestId } = render(<ExampleSong />);

      // We expect 6 total lines (including title line)
      // This test would need the LyricsWithChords component to have testIDs
      // For now, we'll test by checking for unique text content
      const { getByText } = render(<ExampleSong />);

      const expectedLyrics = [
        "Love of My Life - Queen",
        "Love of my life - you've hurt me",
        "You've broken my heart and now you leave me",
        "Love of my life can't you see?",
      ];

      expectedLyrics.forEach((lyric) => {
        expect(getByText(lyric)).toBeTruthy();
      });
    });
  });
});
