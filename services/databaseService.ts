/**
 * Comprehensive Database Service
 *
 * This service provides simple wrapper functions for all Firestore database interactions.
 * It can be called from any page/component in the app.
 *
 * Features:
 * - User management
 * - Playlist operations
 * - Song management
 * - Error handling
 * - TypeScript support
 */

import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
  Timestamp,
} from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import { TabResult, AlbumCover, ArtistCover } from "@/types/search";

// ========================================
// INTERFACES
// ========================================

export interface User {
  id: string;
  email: string;
  name: string;
  photo?: string;
  createdAt: Date;
  lastLoginAt?: Date;
}

export interface PlaylistSong {
  id: string;
  song_name: string;
  artist_name: string;
  tab_url: string;
  preview?: string;
  votes?: number;
  album_cover?: AlbumCover;
  artist_cover?: ArtistCover;
  addedAt: Date;
}

export interface Playlist {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: Date;
  songs: PlaylistSong[];
  songCount?: number; // Computed field for quick access
}

export interface SearchHistory {
  id: string;
  query: string;
  timestamp: Date;
  resultCount?: number;
}

export interface RecentlyPlayed {
  songId: string;
  song_name: string;
  artist_name: string;
  tab_url: string;
  lastPlayedAt: Date;
  playCount: number;
}

export interface ScaleSettings {
  textScale: number;
  chordScale: number;
}

export const DEFAULT_SCALE_SETTINGS: ScaleSettings = {
  textScale: 1,
  chordScale: 1,
};

export const DEFAULT_ACCENT_COLOR = "#ff4081";

// ========================================
// MAIN DATABASE SERVICE CLASS
// ========================================

export class DatabaseService {
  private static db = getFirestore();

  // ========================================
  // USER MANAGEMENT
  // ========================================

  /**
   * Initialize user data when they first sign in
   */
  static async createUser(
    userId: string,
    email: string,
    name: string,
    photo?: string
  ): Promise<boolean> {
    try {
      console.log("🔥 Creating user profile:", email);

      const userRef = doc(this.db, "users", userId);
      await setDoc(
        userRef,
        {
          email,
          name,
          photo: photo || null,
          createdAt: serverTimestamp(),
          lastLoginAt: serverTimestamp(),
        },
        { merge: true }
      );

      // Create default "Liked Songs" playlist
      await this.createDefaultPlaylist(userId);

      console.log("✅ User profile created successfully");
      return true;
    } catch (error) {
      console.error("❌ Error creating user:", error);
      throw new Error(`Failed to create user: ${error}`);
    }
  }
  /**
   * Get user profile data
   */
  static async getUser(userId: string): Promise<User | null> {
    try {
      const userRef = doc(this.db, "users", userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists()) {
        const data = userDoc.data();
        if (!data) return null;

        return {
          id: userId,
          email: data.email || "",
          name: data.name || "",
          photo: data.photo || undefined,
          createdAt: data.createdAt?.toDate() || new Date(),
          lastLoginAt: data.lastLoginAt?.toDate() || undefined,
        };
      }

      return null;
    } catch (error) {
      console.error("❌ Error getting user:", error);
      return null;
    }
  }

  /**
   * Update user profile
   */
  static async updateUser(
    userId: string,
    updates: Partial<Pick<User, "name" | "photo">>
  ): Promise<boolean> {
    try {
      const userRef = doc(this.db, "users", userId);
      await updateDoc(userRef, {
        ...updates,
        lastLoginAt: serverTimestamp(),
      });

      console.log("✅ User profile updated");
      return true;
    } catch (error) {
      console.error("❌ Error updating user:", error);
      return false;
    }
  }

  /**
   * Update user's last login time
   */
  static async updateLastLogin(userId: string): Promise<void> {
    try {
      const userRef = doc(this.db, "users", userId);
      await updateDoc(userRef, {
        lastLoginAt: serverTimestamp(),
      });
    } catch (error) {
      console.error("❌ Error updating last login:", error);
      // Don't throw error for this non-critical operation
    }
  }

  // ========================================
  // USER SETTINGS
  // ========================================

  static async getScaleSettings(userId: string): Promise<ScaleSettings> {
    try {
      const ref = doc(this.db, "users", userId);
      const snap = await getDoc(ref);
      return snap.exists() && snap.data()?.settings?.scaleSettings
        ? snap.data()?.settings?.scaleSettings
        : DEFAULT_SCALE_SETTINGS;
    } catch (error) {
      throw new Error(
        `getScaleSettings failed: ${
          error instanceof Error ? error.message : error
        }`
      );
    }
  }

  static async updateScaleSettings(
    userId: string,
    scale: ScaleSettings
  ): Promise<void> {
    try {
      const ref = doc(this.db, "users", userId);
      await setDoc(
        ref,
        { settings: { scaleSettings: scale, updatedAt: serverTimestamp() } },
        { merge: true }
      );
    } catch (error) {
      throw new Error(
        `updateScaleSettings failed: ${
          error instanceof Error ? error.message : error
        }`
      );
    }
  }

  static async getAccentColor(userId: string): Promise<string> {
    try {
      const ref = doc(this.db, "users", userId);
      const snap = await getDoc(ref);
      return snap.exists() && snap.data()?.settings?.accentColor
        ? snap.data()?.settings?.accentColor
        : DEFAULT_ACCENT_COLOR;
    } catch (error) {
      throw new Error(
        `getAccentColor failed: ${
          error instanceof Error ? error.message : error
        }`
      );
    }
  }

  static async updateAccentColor(
    userId: string,
    accentColor: string
  ): Promise<void> {
    try {
      const ref = doc(this.db, "users", userId);
      await setDoc(
        ref,
        { settings: { accentColor, updatedAt: serverTimestamp() } },
        { merge: true }
      );
    } catch (error) {
      throw new Error(
        `updateAccentColor failed: ${
          error instanceof Error ? error.message : error
        }`
      );
    }
  }

  // ========================================
  // PLAYLIST MANAGEMENT
  // ========================================

  /**
   * Create the default "Liked Songs" playlist
   */
  private static async createDefaultPlaylist(userId: string): Promise<void> {
    try {
      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        "liked-songs"
      );

      const playlistDoc = await getDoc(playlistRef);
      if (!playlistDoc.exists()) {
        await setDoc(playlistRef, {
          id: "liked-songs",
          name: "Liked Songs",
          isDefault: true,
          createdAt: serverTimestamp(),
          songs: [],
        });
        console.log("✅ Created default 'Liked Songs' playlist");
      }
    } catch (error) {
      console.error("❌ Error creating default playlist:", error);
      throw error;
    }
  }

  /**
   * Get all user playlists
   */
  static async getUserPlaylists(userId: string): Promise<Playlist[]> {
    try {
      const playlistsRef = collection(this.db, "users", userId, "playlists");
      const snapshot = await getDocs(playlistsRef);
      const playlists: Playlist[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        playlists.push({
          id: data.id,
          name: data.name,
          isDefault: data.isDefault || false,
          createdAt: data.createdAt?.toDate() || new Date(),
          songs: data.songs || [],
          songCount: data.songs?.length || 0,
        });
      });

      // Sort: default playlists first, then by creation date
      return playlists.sort((a, b) => {
        if (a.isDefault && !b.isDefault) return -1;
        if (!a.isDefault && b.isDefault) return 1;
        return a.createdAt.getTime() - b.createdAt.getTime();
      });
    } catch (error) {
      console.error("❌ Error getting user playlists:", error);
      throw error;
    }
  }

  /**
   * Create a new custom playlist
   */
  static async createPlaylist(
    userId: string,
    name: string
  ): Promise<string | null> {
    try {
      const playlistId = `playlist_${Date.now()}`;
      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );

      await setDoc(playlistRef, {
        id: playlistId,
        name: name.trim(),
        isDefault: false,
        createdAt: serverTimestamp(),
        songs: [],
      });

      console.log("✅ Created new playlist:", name);
      return playlistId;
    } catch (error) {
      console.error("❌ Error creating playlist:", error);
      return null;
    }
  }

  /**
   * Delete a custom playlist (cannot delete default playlists)
   */
  static async deletePlaylist(
    userId: string,
    playlistId: string
  ): Promise<boolean> {
    try {
      // Prevent deletion of default playlists
      if (playlistId === "liked-songs") {
        console.warn("⚠️ Cannot delete default playlist");
        return false;
      }

      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );
      await deleteDoc(playlistRef);

      console.log("✅ Deleted playlist:", playlistId);
      return true;
    } catch (error) {
      console.error("❌ Error deleting playlist:", error);
      return false;
    }
  }

  /**
   * Rename a playlist
   */
  static async renamePlaylist(
    userId: string,
    playlistId: string,
    newName: string
  ): Promise<boolean> {
    try {
      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );
      await updateDoc(playlistRef, {
        name: newName.trim(),
      });

      console.log("✅ Renamed playlist:", newName);
      return true;
    } catch (error) {
      console.error("❌ Error renaming playlist:", error);
      return false;
    }
  } // ========================================
  // SONG MANAGEMENT
  // ========================================

  /**
   * Add a song to a specific playlist
   */
  static async addSongToPlaylist(
    userId: string,
    playlistId: string,
    song: TabResult
  ): Promise<boolean> {
    try {
      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );

      // Generate consistent song ID
      const songId = this.generateSongId(song);

      // Check if song already exists
      const docSnap = await getDoc(playlistRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        const existingSongs = data?.songs || [];

        const songExists = existingSongs.some(
          (existingSong: PlaylistSong) => existingSong.id === songId
        );

        if (songExists) {
          console.log("⚠️ Song already in playlist:", song.song_name);
          return false;
        }
      }

      const playlistSong: PlaylistSong = {
        id: songId,
        song_name: song.song_name || "Unknown Song",
        artist_name: song.artist_name || "Unknown Artist",
        tab_url: song.tab_url || "",
        addedAt: new Date(),
        ...(song.preview && { preview: song.preview }),
        ...(song.album_cover && { album_cover: song.album_cover }),
        ...(song.artist_cover && { artist_cover: song.artist_cover }),
        ...(song.votes !== undefined && { votes: song.votes }),
      };

      await updateDoc(playlistRef, {
        songs: arrayUnion(playlistSong),
      });

      console.log(`✅ Added song to playlist ${playlistId}:`, song.song_name);
      return true;
    } catch (error) {
      console.error(`❌ Error adding song to playlist ${playlistId}:`, error);
      throw error;
    }
  }
  /**
   * Remove a song from a specific playlist
   */
  static async removeSongFromPlaylist(
    userId: string,
    playlistId: string,
    songId: string
  ): Promise<boolean> {
    try {
      console.log(
        `🗑️ Attempting to remove song ${songId} from playlist ${playlistId}`
      );

      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );
      const docSnap = await getDoc(playlistRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        const songs = data?.songs || [];

        console.log(`📋 Current songs in playlist: ${songs.length}`);
        console.log(`🔍 Looking for song ID: ${songId}`);

        const songToRemove = songs.find(
          (song: PlaylistSong) => song.id === songId
        );
        if (songToRemove) {
          console.log(`✅ Found song to remove: ${songToRemove.song_name}`);
        } else {
          console.log(`❌ Song with ID ${songId} not found in playlist`);
          console.log(
            `📋 Available song IDs:`,
            songs.map((s: PlaylistSong) => s.id)
          );
        }

        const updatedSongs = songs.filter(
          (song: PlaylistSong) => song.id !== songId
        );

        await updateDoc(playlistRef, {
          songs: updatedSongs,
        });

        console.log(
          `✅ Removed song from playlist ${playlistId}. Songs count: ${songs.length} -> ${updatedSongs.length}`
        );
        return true;
      } else {
        console.log(`❌ Playlist ${playlistId} not found`);
      }

      return false;
    } catch (error) {
      console.error(
        `❌ Error removing song from playlist ${playlistId}:`,
        error
      );
      return false;
    }
  }

  /**
   * Get songs from a specific playlist
   */
  static async getPlaylistSongs(
    userId: string,
    playlistId: string
  ): Promise<PlaylistSong[]> {
    try {
      const playlistRef = doc(
        this.db,
        "users",
        userId,
        "playlists",
        playlistId
      );
      const docSnap = await getDoc(playlistRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        return data?.songs || [];
      }

      return [];
    } catch (error) {
      console.error("❌ Error getting playlist songs:", error);
      return [];
    }
  }

  /**
   * Check if a song is in a specific playlist
   */
  static async isSongInPlaylist(
    userId: string,
    playlistId: string,
    songId: string
  ): Promise<boolean> {
    try {
      const songs = await this.getPlaylistSongs(userId, playlistId);
      return songs.some((song) => song.id === songId);
    } catch (error) {
      console.error("❌ Error checking if song is in playlist:", error);
      return false;
    }
  }

  // ========================================
  // LIKED SONGS (Convenience methods)
  // ========================================

  /**
   * Add song to liked songs playlist
   */
  static async addToLikedSongs(
    userId: string,
    song: TabResult
  ): Promise<boolean> {
    return this.addSongToPlaylist(userId, "liked-songs", song);
  }

  /**
   * Remove song from liked songs playlist
   */
  static async removeFromLikedSongs(
    userId: string,
    songId: string
  ): Promise<boolean> {
    return this.removeSongFromPlaylist(userId, "liked-songs", songId);
  }

  /**
   * Get all liked songs
   */
  static async getLikedSongs(userId: string): Promise<PlaylistSong[]> {
    return this.getPlaylistSongs(userId, "liked-songs");
  }

  /**
   * Check if song is liked
   */
  static async isSongLiked(userId: string, songId: string): Promise<boolean> {
    return this.isSongInPlaylist(userId, "liked-songs", songId);
  }

  /**
   * Get liked song IDs as a Set for quick lookup
   */
  static async getLikedSongIds(userId: string): Promise<Set<string>> {
    try {
      const likedSongs = await this.getLikedSongs(userId);
      return new Set(likedSongs.map((song) => song.id));
    } catch (error) {
      console.error("❌ Error getting liked song IDs:", error);
      return new Set();
    }
  }

  // ========================================
  // SEARCH HISTORY
  // ========================================

  /**
   * Add search query to user's search history
   */
  static async addSearchHistory(
    userId: string,
    query: string,
    resultCount?: number
  ): Promise<void> {
    try {
      const historyId = `search_${Date.now()}`;
      const historyRef = doc(
        this.db,
        "users",
        userId,
        "searchHistory",
        historyId
      );

      await setDoc(historyRef, {
        id: historyId,
        query: query.trim(),
        timestamp: serverTimestamp(),
        resultCount: resultCount || 0,
      });

      // Keep only last 50 searches
      await this.cleanupSearchHistory(userId);
    } catch (error) {
      console.error("❌ Error adding search history:", error);
      // Don't throw - this is non-critical
    }
  }

  /**
   * Get user's search history
   */
  static async getSearchHistory(
    userId: string,
    limitCount: number = 20
  ): Promise<SearchHistory[]> {
    try {
      const historyRef = collection(this.db, "users", userId, "searchHistory");
      const q = query(
        historyRef,
        orderBy("timestamp", "desc"),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);

      const history: SearchHistory[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        history.push({
          id: data.id,
          query: data.query,
          timestamp: data.timestamp?.toDate() || new Date(),
          resultCount: data.resultCount,
        });
      });

      return history;
    } catch (error) {
      console.error("❌ Error getting search history:", error);
      return [];
    }
  }

  /**
   * Clear user's search history
   */
  static async clearSearchHistory(userId: string): Promise<boolean> {
    try {
      const historyRef = collection(this.db, "users", userId, "searchHistory");
      const snapshot = await getDocs(historyRef);

      const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
      await Promise.all(deletePromises);

      console.log("✅ Cleared search history");
      return true;
    } catch (error) {
      console.error("❌ Error clearing search history:", error);
      return false;
    }
  }

  /**
   * Clean up old search history (keep only latest 50)
   */
  private static async cleanupSearchHistory(userId: string): Promise<void> {
    try {
      const historyRef = collection(this.db, "users", userId, "searchHistory");
      const q = query(historyRef, orderBy("timestamp", "desc"));
      const snapshot = await getDocs(q);

      if (snapshot.docs.length > 50) {
        const docsToDelete = snapshot.docs.slice(50);
        const deletePromises = docsToDelete.map((doc) => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
    } catch (error) {
      console.error("❌ Error cleaning up search history:", error);
    }
  }

  // ========================================
  // RECENTLY PLAYED
  // ========================================

  /**
   * Add/update recently played song
   */
  static async addRecentlyPlayed(
    userId: string,
    song: {
      songId: string;
      song_name: string;
      artist_name: string;
      tab_url: string;
    }
  ): Promise<void> {
    try {
      const recentRef = doc(
        this.db,
        "users",
        userId,
        "recentlyPlayed",
        song.songId
      );

      const existingDoc = await getDoc(recentRef);
      const currentPlayCount = existingDoc.exists()
        ? existingDoc.data()?.playCount || 0
        : 0;

      await setDoc(recentRef, {
        songId: song.songId,
        song_name: song.song_name,
        artist_name: song.artist_name,
        tab_url: song.tab_url,
        lastPlayedAt: serverTimestamp(),
        playCount: currentPlayCount + 1,
      });

      // Keep only last 100 recently played songs
      await this.cleanupRecentlyPlayed(userId);
    } catch (error) {
      console.error("❌ Error adding recently played:", error);
    }
  }

  /**
   * Get recently played songs
   */
  static async getRecentlyPlayed(
    userId: string,
    limitCount: number = 20
  ): Promise<RecentlyPlayed[]> {
    try {
      const recentRef = collection(this.db, "users", userId, "recentlyPlayed");
      const q = query(
        recentRef,
        orderBy("lastPlayedAt", "desc"),
        limit(limitCount)
      );
      const snapshot = await getDocs(q);

      const recentlyPlayed: RecentlyPlayed[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        recentlyPlayed.push({
          songId: data.songId,
          song_name: data.song_name,
          artist_name: data.artist_name,
          tab_url: data.tab_url,
          lastPlayedAt: data.lastPlayedAt?.toDate() || new Date(),
          playCount: data.playCount || 1,
        });
      });

      return recentlyPlayed;
    } catch (error) {
      console.error("❌ Error getting recently played:", error);
      return [];
    }
  }

  /**
   * Clear recently played history
   */
  static async clearRecentlyPlayed(userId: string): Promise<boolean> {
    try {
      const recentRef = collection(this.db, "users", userId, "recentlyPlayed");
      const snapshot = await getDocs(recentRef);

      const deletePromises = snapshot.docs.map((doc) => deleteDoc(doc.ref));
      await Promise.all(deletePromises);

      console.log("✅ Cleared recently played");
      return true;
    } catch (error) {
      console.error("❌ Error clearing recently played:", error);
      return false;
    }
  }

  /**
   * Clean up old recently played (keep only latest 100)
   */
  private static async cleanupRecentlyPlayed(userId: string): Promise<void> {
    try {
      const recentRef = collection(this.db, "users", userId, "recentlyPlayed");
      const q = query(recentRef, orderBy("lastPlayedAt", "desc"));
      const snapshot = await getDocs(q);

      if (snapshot.docs.length > 100) {
        const docsToDelete = snapshot.docs.slice(100);
        const deletePromises = docsToDelete.map((doc) => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
    } catch (error) {
      console.error("❌ Error cleaning up recently played:", error);
    }
  }

  // ========================================
  // UTILITY METHODS
  // ========================================

  /**
   * Get current authenticated user ID
   */
  static getCurrentUserId(): string | null {
    const user = auth().currentUser;
    return user?.uid || null;
  }

  /**
   * Check if user is authenticated
   */
  static isUserAuthenticated(): boolean {
    return auth().currentUser !== null;
  }
  /**
   * Generate a unique song ID from TabResult
   */
  static generateSongId(song: TabResult): string {
    let songId: string;

    // Use existing song_id if available, otherwise create one from song data
    if (song.song_id) {
      songId = song.song_id.toString();
    } else {
      // Create consistent ID from song name, artist, and URL
      const songName = (song.song_name || "Unknown")
        .replace(/[^a-zA-Z0-9]/g, "")
        .toLowerCase();
      const artistName = (song.artist_name || "Unknown")
        .replace(/[^a-zA-Z0-9]/g, "")
        .toLowerCase();
      const urlHash = song.tab_url ? song.tab_url.split("/").pop() || "" : "";

      songId = `${songName}-${artistName}-${urlHash}`;
    }

    console.log(
      `🔑 Generated song ID for "${song.song_name}" by "${song.artist_name}": ${songId}`
    );
    return songId;
  }

  /**
   * Batch operation: Add multiple songs to a playlist
   */
  static async addMultipleSongsToPlaylist(
    userId: string,
    playlistId: string,
    songs: TabResult[]
  ): Promise<{ success: number; failed: number }> {
    let success = 0;
    let failed = 0;

    for (const song of songs) {
      try {
        const result = await this.addSongToPlaylist(userId, playlistId, song);
        if (result) success++;
        else failed++;
      } catch (error) {
        failed++;
      }
    }

    console.log(`✅ Batch add complete: ${success} success, ${failed} failed`);
    return { success, failed };
  }

  /**
   * Get user statistics
   */
  static async getUserStats(userId: string): Promise<{
    totalPlaylists: number;
    totalLikedSongs: number;
    totalRecentlyPlayed: number;
    totalSearches: number;
  }> {
    try {
      const [playlists, likedSongs, recentlyPlayed, searchHistory] =
        await Promise.all([
          this.getUserPlaylists(userId),
          this.getLikedSongs(userId),
          this.getRecentlyPlayed(userId, 1000), // Get all for count
          this.getSearchHistory(userId, 1000), // Get all for count
        ]);

      return {
        totalPlaylists: playlists.length,
        totalLikedSongs: likedSongs.length,
        totalRecentlyPlayed: recentlyPlayed.length,
        totalSearches: searchHistory.length,
      };
    } catch (error) {
      console.error("❌ Error getting user stats:", error);
      return {
        totalPlaylists: 0,
        totalLikedSongs: 0,
        totalRecentlyPlayed: 0,
        totalSearches: 0,
      };
    }
  }
  /**
   * Check which playlists already contain a specific song
   */
  static async getSongPlaylistMembership(
    userId: string,
    song: TabResult
  ): Promise<string[]> {
    try {
      const songId = this.generateSongId(song);

      const playlistsRef = collection(this.db, "users", userId, "playlists");
      const snapshot = await getDocs(playlistsRef);
      const playlistsContainingSong: string[] = [];

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        const songs = data?.songs || [];

        // Check if this playlist contains the song
        const songExists = songs.some(
          (existingSong: PlaylistSong) =>
            existingSong.id === songId ||
            // Also check by song name and artist for more flexible matching
            (existingSong.song_name === song.song_name &&
              existingSong.artist_name === song.artist_name &&
              existingSong.tab_url === song.tab_url)
        );

        if (songExists) {
          playlistsContainingSong.push(data.id);
        }
      });

      console.log(
        `🔍 Song "${song.song_name}" found in ${playlistsContainingSong.length} playlists`
      );
      return playlistsContainingSong;
    } catch (error) {
      console.error("❌ Error checking song playlist membership:", error);
      throw error;
    }
  }
}

// ========================================
// CONVENIENCE EXPORTS
// ========================================

// Export the main service as default
export default DatabaseService;
