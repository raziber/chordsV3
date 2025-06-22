/**
 * Last.fm service tests
 * Author: Razi Berg
 *
 * Tests for the Last.fm API service methods.
 */

import {
  lastfmService,
  getSimilarTracks,
  searchTracks,
  getTrackInfo,
} from "../lastfmService";

// Mock fetch globally
global.fetch = jest.fn();
const mockFetch = fetch as jest.MockedFunction<typeof fetch>;

describe("lastfmService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe("getSimilarTracks", () => {
    it("should return similar tracks for valid input", async () => {
      const mockResponse = {
        similartracks: {
          track: [
            {
              name: "Ray of Light",
              artist: { name: "Madonna" },
              match: 95.5,
              url: "http://www.last.fm/music/Madonna/_/Ray+of+Light",
              mbid: "test-mbid",
            },
            {
              name: "Vogue",
              artist: { name: "Madonna" },
              match: 89.2,
              url: "http://www.last.fm/music/Madonna/_/Vogue",
            },
          ],
          "@attr": {
            artist: "Cher",
            track: "Believe",
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await getSimilarTracks({
        artist: "Cher",
        track: "Believe",
        limit: 2,
      });

      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        name: "Ray of Light",
        artist: "Madonna",
        match: 95.5,
        url: "http://www.last.fm/music/Madonna/_/Ray+of+Light",
        mbid: "test-mbid",
        images: undefined,
      });
      expect(result[1]).toEqual({
        name: "Vogue",
        artist: "Madonna",
        match: 89.2,
        url: "http://www.last.fm/music/Madonna/_/Vogue",
        mbid: undefined,
        images: undefined,
      });
    });

    it("should handle API errors", async () => {
      const mockErrorResponse = {
        error: 6,
        message: "Track not found",
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockErrorResponse,
      } as Response);

      await expect(
        getSimilarTracks({
          artist: "NonExistent",
          track: "NonExistent",
        })
      ).rejects.toThrow("Failed to get similar tracks");
    });

    it("should handle empty results", async () => {
      const mockResponse = {
        similartracks: {
          track: [],
          "@attr": {
            artist: "Unknown",
            track: "Unknown",
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await getSimilarTracks({
        artist: "Unknown",
        track: "Unknown",
      });

      expect(result).toEqual([]);
    });

    it("should handle single track response", async () => {
      const mockResponse = {
        similartracks: {
          track: {
            name: "Single Track",
            artist: { name: "Artist" },
            match: 100,
          },
          "@attr": {
            artist: "Test",
            track: "Test",
          },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await getSimilarTracks({
        artist: "Test",
        track: "Test",
      });

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Single Track");
    });
  });

  describe("searchTracks", () => {
    it("should return search results for valid input", async () => {
      const mockResponse = {
        results: {
          trackmatches: {
            track: [
              {
                name: "Believe",
                artist: "Cher",
                url: "http://www.last.fm/music/Cher/_/Believe",
                listeners: "1000000",
              },
            ],
          },
          "opensearch:Query": {
            "#text": "",
            role: "request",
            searchTerms: "Believe",
            startPage: "1",
          },
          "opensearch:totalResults": "1",
          "opensearch:startIndex": "0",
          "opensearch:itemsPerPage": "10",
          "@attr": {},
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      const result = await searchTracks({
        track: "Believe",
        limit: 10,
      });

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        name: "Believe",
        artist: "Cher",
        url: "http://www.last.fm/music/Cher/_/Believe",
        listeners: "1000000",
        mbid: undefined,
        images: undefined,
      });
    });
  });

  describe("convenience methods", () => {
    it("should call getSimilarTracks with correct parameters", async () => {
      const mockResponse = {
        similartracks: {
          track: [],
          "@attr": { artist: "Test", track: "Test" },
        },
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      await lastfmService.findSimilarSongs("Test Song", "Test Artist", 5);

      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("track=Test+Song")
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("artist=Test+Artist")
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("limit=5")
      );
      expect(mockFetch).toHaveBeenCalledWith(
        expect.stringContaining("autocorrect=1")
      );
    });
  });
  describe("rate limiting", () => {
    it("should respect rate limits between requests", async () => {
      const mockResponse = {
        similartracks: {
          track: [],
          "@attr": { artist: "Test", track: "Test" },
        },
      };

      mockFetch.mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      } as Response);

      // Make two requests
      const promise1 = getSimilarTracks({ artist: "Test1", track: "Test1" });
      const promise2 = getSimilarTracks({ artist: "Test2", track: "Test2" });

      await Promise.all([promise1, promise2]);

      expect(mockFetch).toHaveBeenCalledTimes(2);
    });
  });
});
