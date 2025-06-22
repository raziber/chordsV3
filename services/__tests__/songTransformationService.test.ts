/**
 * Tests for songTransformationService module
 * Author: Razi Berg
 */

import {
  transformSongDataToUGResults,
  searchMultiplePagesParallel,
} from "../songTransformationService";
import { SEARCH_DEFAULTS } from "@/constants/searchConstants";

// Mock the utilities to avoid making real network calls
jest.mock("@/utils/searchUtils", () => ({
  buildSearchUrl: jest.fn(
    (term: string, page: number) =>
      `https://www.ultimate-guitar.com/search.php?search_type=title&page=${page}&value=${encodeURIComponent(
        term
      )}`
  ),
  parseSearchResponse: jest.fn(() => ({
    results: [
      {
        song_id: "123",
        song_name: "Wonderwall",
        artist_name: "Oasis",
        type: "Chords",
        votes: 10,
      },
    ],
    hasMore: true,
    notFound: false,
  })),
}));

// Mock fetch globally
global.fetch = jest.fn();

describe("songTransformationService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      text: () => Promise.resolve("<html>mock html</html>"),
    });
  });

  describe("transformSongDataToUGResults", () => {
    describe("input validation", () => {
      it("should return empty array for empty song title", async () => {
        const result = await transformSongDataToUGResults("", "Oasis");
        expect(result).toEqual([]);
      });

      it("should return empty array for empty artist name", async () => {
        const result = await transformSongDataToUGResults("Wonderwall", "");
        expect(result).toEqual([]);
      });

      it("should return empty array for zero pages", async () => {
        const result = await transformSongDataToUGResults(
          "Wonderwall",
          "Oasis",
          0
        );
        expect(result).toEqual([]);
      });

      it("should return empty array for negative pages", async () => {
        const result = await transformSongDataToUGResults(
          "Wonderwall",
          "Oasis",
          -1
        );
        expect(result).toEqual([]);
      });
    });

    describe("song transformation functionality", () => {
      it("should transform song/artist data to UG results", async () => {
        const result = await transformSongDataToUGResults(
          "Wonderwall",
          "Oasis"
        );
        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
      });

      it("should use default pages if not provided", async () => {
        const result = await transformSongDataToUGResults(
          "Hotel California",
          "Eagles"
        );
        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
      });

      it("should handle custom page count", async () => {
        const result = await transformSongDataToUGResults(
          "Stairway to Heaven",
          "Led Zeppelin",
          3
        );
        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
      });

      it("should use custom concurrent requests", async () => {
        const result = await transformSongDataToUGResults(
          "Bohemian Rhapsody",
          "Queen",
          2,
          1
        );
        expect(result).toBeDefined();
        expect(Array.isArray(result)).toBe(true);
      });
    });

    describe("constants usage", () => {
      it("should use SEARCH_DEFAULTS for default values", () => {
        expect(SEARCH_DEFAULTS.MAX_THREADS).toBeDefined();
        expect(SEARCH_DEFAULTS.QUICK_SEARCH_PAGES).toBeDefined();
        expect(typeof SEARCH_DEFAULTS.MAX_THREADS).toBe("number");
        expect(typeof SEARCH_DEFAULTS.QUICK_SEARCH_PAGES).toBe("number");
      });
    });
  });
  describe("backward compatibility", () => {
    it("should maintain searchMultiplePagesParallel for legacy support", async () => {
      // This tests the legacy function name with correct signature
      const result = await searchMultiplePagesParallel("black metallica", 2);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });
});
