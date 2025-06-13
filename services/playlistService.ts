import firestore from "@react-native-firebase/firestore";
import auth from "@react-native-firebase/auth";
import { TabResult } from "@/types/search";

export interface PlaylistSong {
  id: string;
  song_name: string;
  artist_name: string;
  tab_url: string;
  votes?: number;
  addedAt: Date;
}

export interface Playlist {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: Date;
  songs: PlaylistSong[];
}

export class PlaylistService {
  private static getUserPlaylistsRef(userId: string) {
    return firestore().collection("users").doc(userId).collection("playlists");
  }

  private static getUserRef(userId: string) {
    const doc = firestore().collection("users").doc(userId);
    return doc;
  }

  /**
   * Initialize user profile and default playlists
   * This should be called when a user first signs in
   */ static async initializeUserData(
    userId: string,
    email: string,
    name: string
  ) {
    try {
      console.log("🔥 Initializing user data for:", email);

      // Use the direct approach since it works
      const directUserRef = firestore().collection("users").doc(userId);
      try {
        await directUserRef.set(
          {
            email,
            name,
            createdAt: firestore.FieldValue.serverTimestamp(),
          },
          { merge: true }
        );
        console.log("✅ User profile created/updated successfully");
      } catch (error) {
        console.error("❌ Error creating user profile:", error);
        throw new Error(`Failed to create user profile: ${error}`);
      }

      // Create default "Liked Songs" playlist
      const likedSongsRef = firestore()
        .collection("users")
        .doc(userId)
        .collection("playlists")
        .doc("liked-songs");

      try {
        const likedSongsDoc = await likedSongsRef.get();

        if (!likedSongsDoc.exists) {
          await likedSongsRef.set({
            id: "liked-songs",
            name: "Liked Songs",
            isDefault: true,
            createdAt: firestore.FieldValue.serverTimestamp(),
            songs: [],
          });
          console.log('✅ Created default "Liked Songs" playlist');
        } else {
          console.log('✅ "Liked Songs" playlist already exists');
        }
      } catch (playlistError) {
        console.error("❌ Error with Liked Songs playlist:", playlistError);
        throw playlistError;
      }
    } catch (error) {
      console.error("❌ Error initializing user data:", error);
      throw error;
    }
  }
  /**
   * Add song to liked songs playlist
   */
  static async addToLikedSongs(userId: string, song: TabResult) {
    try {
      console.log("🎵 Adding song to liked songs:", song.song_name);

      const playlistRef = this.getUserPlaylistsRef(userId).doc("liked-songs");

      // Check if song already exists to avoid duplicates
      const doc = await playlistRef.get();
      const songId =
        song.song_id?.toString() ||
        `${song.song_name || "Unknown"}-${
          song.artist_name || "Unknown"
        }-${Date.now()}`;

      if (doc.exists()) {
        const data = doc.data();
        const existingSongs = data?.songs || [];

        const songExists = existingSongs.some(
          (existingSong: PlaylistSong) => existingSong.id === songId
        );

        if (songExists) {
          console.log("⚠️ Song already in liked songs:", song.song_name);
          return false; // Song already exists
        }
      } else {
        // If playlist doesn't exist, create it first
        console.log("⚠️ Liked Songs playlist doesn't exist, creating it...");
        await playlistRef.set({
          id: "liked-songs",
          name: "Liked Songs",
          isDefault: true,
          createdAt: firestore.FieldValue.serverTimestamp(),
          songs: [],
        });
      }

      const playlistSong: PlaylistSong = {
        id: songId,
        song_name: song.song_name || "Unknown Song",
        artist_name: song.artist_name || "Unknown Artist",
        tab_url: song.tab_url || "",
        votes: song.votes,
        addedAt: new Date(),
      };

      await playlistRef.update({
        songs: firestore.FieldValue.arrayUnion(playlistSong),
      });

      console.log("✅ Added song to liked songs:", song.song_name);
      return true;
    } catch (error) {
      console.error("❌ Error adding song to liked songs:", error);
      throw error;
    }
  }

  /**
   * Remove song from liked songs playlist
   */
  static async removeFromLikedSongs(userId: string, songId: string) {
    try {
      console.log("🗑️ Removing song from liked songs:", songId);

      const playlistRef = this.getUserPlaylistsRef(userId).doc("liked-songs");
      const doc = await playlistRef.get();

      if (doc.exists()) {
        const data = doc.data();
        const songs = data?.songs || [];
        const updatedSongs = songs.filter(
          (song: PlaylistSong) => song.id !== songId
        );

        await playlistRef.update({
          songs: updatedSongs,
        });

        console.log("✅ Removed song from liked songs:", songId);
        return true;
      }

      return false;
    } catch (error) {
      console.error("❌ Error removing song from liked songs:", error);
      throw error;
    }
  }

  /**
   * Check if song is in liked songs
   */
  static async isSongLiked(userId: string, songId: string): Promise<boolean> {
    try {
      const playlistRef = this.getUserPlaylistsRef(userId).doc("liked-songs");
      const doc = await playlistRef.get();

      if (doc.exists()) {
        const data = doc.data();
        const songs = data?.songs || [];
        return songs.some((song: PlaylistSong) => song.id === songId);
      }

      return false;
    } catch (error) {
      console.error("❌ Error checking if song is liked:", error);
      return false;
    }
  }

  /**
   * Get user's playlists
   */ static async getUserPlaylists(userId: string): Promise<Playlist[]> {
    try {
      const snapshot = await this.getUserPlaylistsRef(userId).get();
      const playlists: Playlist[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        playlists.push({
          id: data.id,
          name: data.name,
          isDefault: data.isDefault,
          createdAt: data.createdAt?.toDate() || new Date(),
          songs: data.songs || [],
        });
      });

      // Sort playlists: default playlists first, then by creation date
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
   * Get liked songs playlist
   */ static async getLikedSongs(userId: string): Promise<PlaylistSong[]> {
    try {
      const playlistRef = this.getUserPlaylistsRef(userId).doc("liked-songs");
      const doc = await playlistRef.get();

      if (doc.exists()) {
        const data = doc.data();
        return data?.songs || [];
      }

      return [];
    } catch (error) {
      console.error("❌ Error getting liked songs:", error);
      console.error("userId:", userId);
      throw error;
    }
  }

  /**
   * Create a new custom playlist
   */
  static async createPlaylist(userId: string, name: string): Promise<string> {
    try {
      console.log("🆕 Creating new playlist:", name);

      const playlistId = `playlist_${Date.now()}`;
      const playlistRef = this.getUserPlaylistsRef(userId).doc(playlistId);

      await playlistRef.set({
        id: playlistId,
        name,
        isDefault: false,
        createdAt: firestore.FieldValue.serverTimestamp(),
        songs: [],
      });

      console.log("✅ Created new playlist:", name);
      return playlistId;
    } catch (error) {
      console.error("❌ Error creating playlist:", error);
      throw error;
    }
  }
  /**
   * Add song to a specific playlist
   */
  static async addToPlaylist(
    userId: string,
    playlistId: string,
    song: TabResult
  ) {
    try {
      console.log(`🎵 Adding song to playlist ${playlistId}:`, song.song_name);

      const playlistRef = this.getUserPlaylistsRef(userId).doc(playlistId);

      // Check if song already exists to avoid duplicates
      const doc = await playlistRef.get();
      const songId =
        song.song_id?.toString() ||
        `${song.song_name || "Unknown"}-${
          song.artist_name || "Unknown"
        }-${Date.now()}`;

      if (doc.exists()) {
        const data = doc.data();
        const existingSongs = data?.songs || [];

        const songExists = existingSongs.some(
          (existingSong: PlaylistSong) => existingSong.id === songId
        );

        if (songExists) {
          console.log(
            `⚠️ Song already in playlist ${playlistId}:`,
            song.song_name
          );
          return false;
        }
      } else {
        // If playlist doesn't exist, it's an error for custom playlists
        console.error(`❌ Playlist ${playlistId} does not exist`);
        throw new Error(`Playlist ${playlistId} does not exist`);
      }
      const playlistSong: PlaylistSong = {
        id: songId,
        song_name: song.song_name || "Unknown Song",
        artist_name: song.artist_name || "Unknown Artist",
        tab_url: song.tab_url || "",
        votes: song.votes,
        addedAt: new Date(),
      };

      await playlistRef.update({
        songs: firestore.FieldValue.arrayUnion(playlistSong),
      });

      console.log(`✅ Added song to playlist ${playlistId}:`, song.song_name);
      return true;
    } catch (error) {
      console.error(`❌ Error adding song to playlist ${playlistId}:`, error);
      throw error;
    }
  }
}
