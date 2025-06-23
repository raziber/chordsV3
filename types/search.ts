/**
 * Types for search functionality - handles suggestions, search results, and tab data
 * Author: Razi Berg
 */

// ========================================
// CORE SEARCH TYPES
// ========================================

export interface Suggestion {
  id: string;
  text: string;
}

export type SearchEntityId = string | number;

// ========================================
// COVER IMAGE TYPES
// ========================================

export interface CoverImageData {
  small?: string;
  medium?: string;
  large?: string;
  [key: string]: string | undefined;
}

export interface AlbumCover {
  has_album_cover: boolean;
  web_album_cover?: string | CoverImageData;
}

export interface ArtistCover {
  has_artist_cover: boolean;
  web_artist_cover?: string | CoverImageData;
}

// ========================================
// SEARCH RESULT INTERFACES
// ========================================

export interface ParsedSearchResult {
  id: string;
  song_name: string;
  artist_name: string;
  type: string;
  rating?: number;
  votes?: number;
  url?: string;
}

export interface SearchResult {
  id?: SearchEntityId;
  song_id?: SearchEntityId;
  song_name?: string;
  artist_id?: SearchEntityId;
  artist_name?: string;
  type?: string;
  tab_url?: string;
  marketing_type?: string;
  votes?: number;
  duration?: string;
}

export interface TabResult {
  id?: SearchEntityId;
  song_id?: SearchEntityId;
  tab_url?: string;
  votes?: number;
  song_name?: string;
  artist_name?: string;
  preview?: string;
  type?: string;
  difficulty?: string;
  rating?: number;
  album_cover?: AlbumCover;
  artist_cover?: ArtistCover;
}
