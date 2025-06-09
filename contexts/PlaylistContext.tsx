import React, { createContext, useContext, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { playlistService, Playlist } from "@/lib/playlistService";

interface PlaylistContextType {
  playlists: Playlist[];
  createPlaylist: (name: string) => Promise<void>;
  deletePlaylist: (id: string) => Promise<void>;
  addSongToPlaylist: (playlistId: string, songId: number) => Promise<void>;
  removeSongFromPlaylist: (playlistId: string, songId: number) => Promise<void>;
  updatePlaylistName: (playlistId: string, name: string) => Promise<void>;
  isLoading: boolean;
  error: string | null;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(
  undefined
);

export function PlaylistProvider({ children }: { children: React.ReactNode }) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  useEffect(() => {
    if (user?.id) {
      loadPlaylists();
    } else {
      setPlaylists([]);
      setIsLoading(false);
    }
  }, [user]);
  const loadPlaylists = async () => {
    if (!user?.id) return;

    try {
      setIsLoading(true);
      setError(null);
      const loadedPlaylists = await playlistService.getUserPlaylists(user.id);
      setPlaylists(loadedPlaylists);
    } catch (error) {
      console.error("Failed to load playlists:", error);
      setError("Failed to load playlists");
    } finally {
      setIsLoading(false);
    }
  };
  const createPlaylist = async (name: string) => {
    if (!user?.id) throw new Error("User not authenticated");

    try {
      setError(null);
      await playlistService.createPlaylist(user.id, name);
      await loadPlaylists(); // Refresh the list
    } catch (error) {
      console.error("Failed to create playlist:", error);
      setError("Failed to create playlist");
      throw error;
    }
  };

  const deletePlaylist = async (id: string) => {
    try {
      setError(null);
      await playlistService.deletePlaylist(id);
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
    } catch (error) {
      console.error("Failed to delete playlist:", error);
      setError("Failed to delete playlist");
      throw error;
    }
  };

  const addSongToPlaylist = async (playlistId: string, songId: number) => {
    try {
      setError(null);
      await playlistService.addSongToPlaylist(playlistId, songId);

      // Update local state
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? { ...p, songIds: [...p.songIds, songId], updatedAt: new Date() }
            : p
        )
      );
    } catch (error) {
      console.error("Failed to add song to playlist:", error);
      setError("Failed to add song to playlist");
      throw error;
    }
  };

  const removeSongFromPlaylist = async (playlistId: string, songId: number) => {
    try {
      setError(null);
      await playlistService.removeSongFromPlaylist(playlistId, songId);

      // Update local state
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId
            ? {
                ...p,
                songIds: p.songIds.filter((id) => id !== songId),
                updatedAt: new Date(),
              }
            : p
        )
      );
    } catch (error) {
      console.error("Failed to remove song from playlist:", error);
      setError("Failed to remove song from playlist");
      throw error;
    }
  };

  const updatePlaylistName = async (playlistId: string, name: string) => {
    try {
      setError(null);
      await playlistService.updatePlaylistName(playlistId, name);

      // Update local state
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId ? { ...p, name, updatedAt: new Date() } : p
        )
      );
    } catch (error) {
      console.error("Failed to update playlist name:", error);
      setError("Failed to update playlist name");
      throw error;
    }
  };

  return (
    <PlaylistContext.Provider
      value={{
        playlists,
        createPlaylist,
        deletePlaylist,
        addSongToPlaylist,
        removeSongFromPlaylist,
        updatePlaylistName,
        isLoading,
        error,
      }}
    >
      {children}
    </PlaylistContext.Provider>
  );
}

export const usePlaylist = () => {
  const context = useContext(PlaylistContext);
  if (!context) {
    throw new Error("usePlaylist must be used within PlaylistProvider");
  }
  return context;
};
