/**
 * Tests for Spotify Auth Service
 * Author: Razi Berg
 */

// Mock expo-auth-session for testing
jest.mock("expo-auth-session", () => ({
  makeRedirectUri: jest.fn(() => "myapp://callback"),
}));

import { spotifyAuthService } from "../spotifyAuthService";
import { SPOTIFY_CLIENT_ID, SPOTIFY_SCOPES } from "../../constants/spotify";

describe("spotifyAuthService", () => {
  describe("constants", () => {
    test("should have valid client ID", () => {
      expect(SPOTIFY_CLIENT_ID).toBe("6ded5c5d171b419cab3b72fa0b24ec25");
    });

    test("should have required scopes", () => {
      expect(SPOTIFY_SCOPES).toContain("user-read-email");
      expect(SPOTIFY_SCOPES).toContain("user-read-private");
    });
  });

  describe("service methods", () => {
    test("should export required methods", () => {
      expect(typeof spotifyAuthService.login).toBe("function");
      expect(typeof spotifyAuthService.logout).toBe("function");
      expect(typeof spotifyAuthService.isAuthenticated).toBe("function");
      expect(typeof spotifyAuthService.getCurrentUser).toBe("function");
      expect(typeof spotifyAuthService.makeAuthenticatedRequest).toBe(
        "function"
      );
    });
  });
});
