/**
 * Tests for searchUtils utility functions
 * Author: Razi Berg
 */

import {
  buildSearchUrl,
  sortByVotes,
  parseSearchResponse,
} from "../searchUtils";
import { TabResult } from "@/types/search";

// ======================= buildSearchUrl Tests =======================

describe("buildSearchUrl", () => {
  it("should build correct URL with basic search term", () => {
    const result = buildSearchUrl("hello world", 1);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=hello%20world";

    expect(result).toBe(expected);
  });

  it("should handle special characters in search term", () => {
    const result = buildSearchUrl("café & bar", 2);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=2&value=caf%C3%A9%20%26%20bar";

    expect(result).toBe(expected);
  });

  it("should trim whitespace from search term", () => {
    const result = buildSearchUrl("  trimmed  ", 1);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=trimmed";

    expect(result).toBe(expected);
  });

  it("should handle empty search term", () => {
    const result = buildSearchUrl("", 1);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=";

    expect(result).toBe(expected);
  });

  it("should handle different page numbers", () => {
    const result = buildSearchUrl("test", 5);
    const expected =
      "https://www.ultimate-guitar.com/search.php?search_type=title&page=5&value=test";

    expect(result).toBe(expected);
  });
});

// ======================= sortByVotes Tests =======================

describe("sortByVotes", () => {
  const mockTabResults: TabResult[] = [
    {
      id: 1,
      song_name: "Song A",
      artist_name: "Artist A",
      votes: 50,
    } as TabResult,
    {
      id: 2,
      song_name: "Song B",
      artist_name: "Artist B",
      votes: 100,
    } as TabResult,
    {
      id: 3,
      song_name: "Song C",
      artist_name: "Artist C",
      votes: 25,
    } as TabResult,
    { id: 4, song_name: "Song D", artist_name: "Artist D" } as TabResult, // No votes property
  ];

  it("should sort results by votes in descending order", () => {
    const result = sortByVotes(mockTabResults);

    expect(result[0].votes).toBe(100);
    expect(result[1].votes).toBe(50);
    expect(result[2].votes).toBe(25);
    expect(result[3].votes).toBeUndefined();
  });
  it("should handle results with no votes (treat as 0)", () => {
    const result = sortByVotes(mockTabResults);
    const lastItem = result[result.length - 1];

    expect(lastItem.votes).toBeUndefined();
    expect(lastItem.song_name).toBe("Song D");
  });

  it("should not mutate the original array", () => {
    const originalOrder = [...mockTabResults];
    sortByVotes(mockTabResults);

    expect(mockTabResults).toEqual(originalOrder);
  });

  it("should handle empty array", () => {
    const result = sortByVotes([]);

    expect(result).toEqual([]);
  });

  it("should handle array with single item", () => {
    const singleItem = [mockTabResults[0]];
    const result = sortByVotes(singleItem);

    expect(result).toEqual(singleItem);
  });
});

// ======================= parseSearchResponse Tests =======================

describe("parseSearchResponse", () => {
  it("should return notFound true when no JSON found in HTML", () => {
    const htmlContent = "<html><body>No JSON here</body></html>";
    const result = parseSearchResponse(htmlContent, 1);

    expect(result.notFound).toBe(true);
    expect(result.results).toEqual([]);
    expect(result.hasMore).toBe(false);
  });

  it("should handle invalid JSON gracefully", () => {
    // Mock the extractJsonFromHtml to return invalid JSON
    jest.doMock("@/lib/search/extractJsonFromHtml", () => ({
      extractJsonFromHtml: () => "{ invalid json",
    }));

    const htmlContent = "<html><body>Some content</body></html>";
    const result = parseSearchResponse(htmlContent, 1);

    expect(result.notFound).toBe(true);
    expect(result.results).toEqual([]);
    expect(result.hasMore).toBe(false);
  });

  // Note: More comprehensive tests would require mocking the extractJsonFromHtml function
  // and providing realistic JSON structures. This is a basic example showing the structure.
});
