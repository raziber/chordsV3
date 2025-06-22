/**
 * Spotify authentication service using PKCE flow
 * Author: Razi Berg
 *
 * Handles OAuth authentication with Spotify using Authorization Code Flow with PKCE.
 * Provides methods for login, logout, token refresh, and secure token storage.
 */

import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";
import {
  SPOTIFY_CLIENT_ID,
  SPOTIFY_REDIRECT_URI,
  SPOTIFY_SCOPES,
  SPOTIFY_AUTH_ENDPOINT,
  SPOTIFY_TOKEN_ENDPOINT,
  SPOTIFY_API_BASE_URL,
  SPOTIFY_ACCESS_TOKEN_KEY,
  SPOTIFY_REFRESH_TOKEN_KEY,
  SPOTIFY_TOKEN_EXPIRY_KEY,
} from "../constants/spotify";

// ======================= Types =======================

interface SpotifyTokens {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
}

interface SpotifyUser {
  id: string;
  display_name: string | null;
  email: string;
  images?: Array<{ url: string; height: number; width: number }>;
}

// ======================= Token Management =======================

/**
 * Stores tokens securely on the device
 */
async function storeTokens(tokens: SpotifyTokens): Promise<void> {
  try {
    await SecureStore.setItemAsync(
      SPOTIFY_ACCESS_TOKEN_KEY,
      tokens.accessToken
    );
    if (tokens.refreshToken) {
      await SecureStore.setItemAsync(
        SPOTIFY_REFRESH_TOKEN_KEY,
        tokens.refreshToken
      );
    }
    await SecureStore.setItemAsync(
      SPOTIFY_TOKEN_EXPIRY_KEY,
      tokens.expiresAt.toString()
    );
  } catch (error) {
    console.error("Failed to store Spotify tokens:", error);
    throw new Error("Failed to store authentication tokens");
  }
}

/**
 * Retrieves stored tokens from secure storage
 */
async function getStoredTokens(): Promise<SpotifyTokens | null> {
  try {
    const accessToken = await SecureStore.getItemAsync(
      SPOTIFY_ACCESS_TOKEN_KEY
    );
    const refreshToken = await SecureStore.getItemAsync(
      SPOTIFY_REFRESH_TOKEN_KEY
    );
    const expiresAt = await SecureStore.getItemAsync(SPOTIFY_TOKEN_EXPIRY_KEY);

    if (!accessToken || !expiresAt) {
      return null;
    }

    return {
      accessToken,
      refreshToken: refreshToken || undefined,
      expiresAt: parseInt(expiresAt, 10),
    };
  } catch (error) {
    console.error("Failed to retrieve Spotify tokens:", error);
    return null;
  }
}

/**
 * Clears all stored tokens
 */
async function clearStoredTokens(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(SPOTIFY_ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(SPOTIFY_REFRESH_TOKEN_KEY);
    await SecureStore.deleteItemAsync(SPOTIFY_TOKEN_EXPIRY_KEY);
  } catch (error) {
    console.error("Failed to clear Spotify tokens:", error);
  }
}

/**
 * Checks if token is still valid (with 5-minute buffer)
 */
function isTokenValid(expiresAt: number): boolean {
  const currentTime = Date.now();
  const bufferTime = 5 * 60 * 1000; // 5 minutes buffer
  return currentTime < expiresAt - bufferTime;
}

// ======================= Authentication Flow =======================

/**
 * Initiates Spotify OAuth flow with PKCE
 */
async function login(): Promise<SpotifyTokens> {
  try {
    // Complete any existing auth session
    WebBrowser.maybeCompleteAuthSession();

    // Create discovery document
    const discovery = {
      authorizationEndpoint: SPOTIFY_AUTH_ENDPOINT,
      tokenEndpoint: SPOTIFY_TOKEN_ENDPOINT,
    };

    // Create auth request with PKCE
    const request = new AuthSession.AuthRequest({
      clientId: SPOTIFY_CLIENT_ID,
      scopes: SPOTIFY_SCOPES,
      redirectUri: SPOTIFY_REDIRECT_URI,
      responseType: AuthSession.ResponseType.Code,
      usePKCE: true,
    });

    // Load the request
    await request.getAuthRequestConfigAsync();

    // Prompt user for authentication
    const result = await request.promptAsync(discovery);

    if (result.type !== "success") {
      throw new Error("Authentication was cancelled or failed");
    }

    if (!result.params.code) {
      throw new Error("No authorization code received");
    }

    // Exchange code for tokens
    const tokenResult = await AuthSession.exchangeCodeAsync(
      {
        clientId: SPOTIFY_CLIENT_ID,
        code: result.params.code,
        redirectUri: SPOTIFY_REDIRECT_URI,
        extraParams: {
          code_verifier: request.codeVerifier!,
        },
      },
      discovery
    );

    // Calculate expiry time
    const expiresAt = Date.now() + (tokenResult.expiresIn || 3600) * 1000;

    const tokens: SpotifyTokens = {
      accessToken: tokenResult.accessToken,
      refreshToken: tokenResult.refreshToken || undefined,
      expiresAt,
    };

    // Store tokens securely
    await storeTokens(tokens);

    return tokens;
  } catch (error) {
    console.error("Spotify login failed:", error);
    throw error;
  }
}

/**
 * Refreshes access token using refresh token
 */
async function refreshToken(): Promise<SpotifyTokens> {
  try {
    const storedTokens = await getStoredTokens();

    if (!storedTokens?.refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await fetch(SPOTIFY_TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        grant_type: "refresh_token",
        refresh_token: storedTokens.refreshToken,
        client_id: SPOTIFY_CLIENT_ID,
      }).toString(),
    });

    if (!response.ok) {
      throw new Error(`Token refresh failed: ${response.status}`);
    }

    const data = await response.json();
    const expiresAt = Date.now() + (data.expires_in || 3600) * 1000;

    const newTokens: SpotifyTokens = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || storedTokens.refreshToken,
      expiresAt,
    };

    await storeTokens(newTokens);
    return newTokens;
  } catch (error) {
    console.error("Token refresh failed:", error);
    throw error;
  }
}

/**
 * Gets a valid access token, refreshing if necessary
 */
async function getValidAccessToken(): Promise<string> {
  try {
    const storedTokens = await getStoredTokens();

    if (!storedTokens) {
      throw new Error("No tokens stored. Please login first.");
    }

    // Check if token is still valid
    if (isTokenValid(storedTokens.expiresAt)) {
      return storedTokens.accessToken;
    }

    // Token expired, try to refresh
    if (storedTokens.refreshToken) {
      const newTokens = await refreshToken();
      return newTokens.accessToken;
    }

    // No refresh token, need to login again
    throw new Error(
      "Token expired and no refresh token available. Please login again."
    );
  } catch (error) {
    console.error("Failed to get valid access token:", error);
    throw error;
  }
}

/**
 * Logs out user and clears stored tokens
 */
async function logout(): Promise<void> {
  try {
    await clearStoredTokens();
  } catch (error) {
    console.error("Logout failed:", error);
    throw error;
  }
}

/**
 * Checks if user is currently authenticated
 */
async function isAuthenticated(): Promise<boolean> {
  try {
    const storedTokens = await getStoredTokens();

    if (!storedTokens) {
      return false;
    }

    // Check if we can get a valid token (handles refresh automatically)
    try {
      await getValidAccessToken();
      return true;
    } catch {
      return false;
    }
  } catch (error) {
    console.error("Failed to check authentication status:", error);
    return false;
  }
}

// ======================= API Requests =======================

/**
 * Makes authenticated request to Spotify API
 */
async function makeAuthenticatedRequest(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  try {
    const accessToken = await getValidAccessToken();

    const response = await fetch(`${SPOTIFY_API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    return response;
  } catch (error) {
    console.error("Spotify API request failed:", error);
    throw error;
  }
}

/**
 * Gets current user profile information
 */
async function getCurrentUser(): Promise<SpotifyUser> {
  try {
    const response = await makeAuthenticatedRequest("/me");

    if (!response.ok) {
      throw new Error(`Failed to get user profile: ${response.status}`);
    }

    const userData = await response.json();
    return userData as SpotifyUser;
  } catch (error) {
    console.error("Failed to get current user:", error);
    throw error;
  }
}

// ======================= Exports =======================

export const spotifyAuthService = {
  login,
  logout,
  refreshToken,
  getValidAccessToken,
  isAuthenticated,
  makeAuthenticatedRequest,
  getCurrentUser,
};

export type { SpotifyTokens, SpotifyUser };
