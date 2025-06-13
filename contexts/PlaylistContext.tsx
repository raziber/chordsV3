import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
} from "react";

interface PlaylistContextType {
  // Trigger to force refresh of playlist data
  refreshTrigger: number;
  // Function to notify that playlists have been updated
  notifyPlaylistUpdate: () => void;
}

const PlaylistContext = createContext<PlaylistContextType | undefined>(
  undefined
);

interface PlaylistProviderProps {
  children: ReactNode;
}

export const PlaylistProvider: React.FC<PlaylistProviderProps> = ({
  children,
}) => {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const notifyPlaylistUpdate = useCallback(() => {
    console.log("📋 Playlist update notification triggered");
    setRefreshTrigger((prev) => prev + 1);
  }, []);

  return (
    <PlaylistContext.Provider value={{ refreshTrigger, notifyPlaylistUpdate }}>
      {children}
    </PlaylistContext.Provider>
  );
};

export const usePlaylistContext = () => {
  const context = useContext(PlaylistContext);
  if (context === undefined) {
    throw new Error(
      "usePlaylistContext must be used within a PlaylistProvider"
    );
  }
  return context;
};
