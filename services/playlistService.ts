import DatabaseService, {
  type Playlist,
  type PlaylistSong,
} from "@/services/databaseService";
import { TabResult } from "@/types/search";

// Re-export types for backward compatibility
export type { Playlist, PlaylistSong };

/**
 * PlaylistService - Legacy wrapper around DatabaseService
 *
 * This class maintains backward compatibility with existing code
 * while delegating to the new DatabaseService.
 *
 * @deprecated Use DatabaseService directly for new code
 */
export class PlaylistService {
  // Keep private helper methods for backward compatibility
  private static getUserPlaylistsRef(userId: string) {
    // This method is no longer used internally but kept for compatibility
    return null;
  }

  private static getUserRef(userId: string) {
    // This method is no longer used internally but kept for compatibility
    return null;
  }

  /**
   * Initialize user profile and default playlists
   * This should be called when a user first signs in
   */
  static async initializeUserData(userId: string, email: string, name: string) {
    return DatabaseService.createUser(userId, email, name);
  }

  /**
   * Add song to liked songs playlist
   */
  static async addToLikedSongs(userId: string, song: TabResult) {
    return DatabaseService.addToLikedSongs(userId, song);
  }

  /**
   * Remove song from liked songs playlist
   */
  static async removeFromLikedSongs(userId: string, songId: string) {
    return DatabaseService.removeFromLikedSongs(userId, songId);
  }

  /**
   * Check if song is in liked songs
   */
  static async isSongLiked(userId: string, songId: string): Promise<boolean> {
    return DatabaseService.isSongLiked(userId, songId);
  }

  /**
   * Get liked songs playlist
   */
  static async getLikedSongs(userId: string): Promise<PlaylistSong[]> {
    return DatabaseService.getLikedSongs(userId);
  }

  /**
   * Get user's playlists
   */
  static async getUserPlaylists(userId: string): Promise<Playlist[]> {
    return DatabaseService.getUserPlaylists(userId);
  }

  /**
   * Create a new custom playlist
   */
  static async createPlaylist(userId: string, name: string): Promise<string> {
    const playlistId = await DatabaseService.createPlaylist(userId, name);
    if (!playlistId) {
      throw new Error("Failed to create playlist");
    }
    return playlistId;
  }

  /**
   * Add song to a specific playlist
   */
  static async addToPlaylist(
    userId: string,
    playlistId: string,
    song: TabResult
  ) {
    return DatabaseService.addSongToPlaylist(userId, playlistId, song);
  }
}
