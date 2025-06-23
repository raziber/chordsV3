/**
 * Types for iTunes Search API responses
 */

export interface ItunesTrack {
  trackId: number;
  trackName: string;
  artistName: string;
  collectionName?: string;
  artworkUrl100?: string;
  previewUrl?: string;
  trackViewUrl?: string;
}

export interface ItunesSearchResponse {
  resultCount: number;
  results: ItunesTrack[];
}
