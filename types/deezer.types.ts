/**
 * Types for Deezer API responses
 */

export interface DeezerArtist {
  id: number;
  name: string;
  link: string;
  tracklist: string;
}

export interface DeezerTrack {
  id: number;
  title: string;
  link: string;
  preview: string;
  artist: DeezerArtist;
}

export interface DeezerSearchResponse {
  data: DeezerTrack[];
}

export interface DeezerRelatedArtistsResponse {
  data: DeezerArtist[];
}

export interface DeezerTopTracksResponse {
  data: DeezerTrack[];
}
