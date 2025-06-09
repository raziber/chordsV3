import {
  collection,
  doc,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  updateDoc,
  deleteDoc,
  getDoc,
  arrayUnion,
  arrayRemove,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Playlist {
  id: string;
  name: string;
  songIds: number[];
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class PlaylistService {
  async getUserPlaylists(userId: string): Promise<Playlist[]> {
    const q = query(
      collection(db, "playlists"),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    );

    const snapshot = await getDocs(q);
    return snapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt.toDate(),
          updatedAt: doc.data().updatedAt.toDate(),
        } as Playlist)
    );
  }

  async createPlaylist(userId: string, name: string): Promise<string> {
    const docRef = await addDoc(collection(db, "playlists"), {
      name,
      songIds: [],
      userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    return docRef.id;
  }

  async getPlaylist(playlistId: string): Promise<Playlist | null> {
    const docRef = doc(db, "playlists", playlistId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
      } as Playlist;
    }
    return null;
  }

  async addSongToPlaylist(playlistId: string, songId: number): Promise<void> {
    const playlistRef = doc(db, "playlists", playlistId);

    await updateDoc(playlistRef, {
      songIds: arrayUnion(songId),
      updatedAt: new Date(),
    });
  }

  async removeSongFromPlaylist(
    playlistId: string,
    songId: number
  ): Promise<void> {
    const playlistRef = doc(db, "playlists", playlistId);

    await updateDoc(playlistRef, {
      songIds: arrayRemove(songId),
      updatedAt: new Date(),
    });
  }

  async deletePlaylist(playlistId: string): Promise<void> {
    await deleteDoc(doc(db, "playlists", playlistId));
  }

  async updatePlaylistName(playlistId: string, name: string): Promise<void> {
    const playlistRef = doc(db, "playlists", playlistId);

    await updateDoc(playlistRef, {
      name,
      updatedAt: new Date(),
    });
  }
}

export const playlistService = new PlaylistService();
