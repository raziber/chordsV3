/**
 * Service for fetching Last.fm chart tracks with cover images
 * Author: Razi Berg
 */
import { LASTFM_API_BASE_URL, LASTFM_API_KEY } from "@/constants/lastfm";
import CacheService from "@/services/cacheService";

export interface ChartTrack {
  title: string;
  artist: string;
  cover?: string;
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch ${url}: ${res.status}`);
  }
  return (await res.json()) as T;
}

const CACHE_PREFIX = "lastfm-top-tracks:";
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export async function getLastfmTopTracks(limit = 50): Promise<ChartTrack[]> {
  const cacheKey = `${CACHE_PREFIX}${limit}`;
  const cached = await CacheService.getItem<ChartTrack[]>(cacheKey);
  if (cached) return cached;

  const url = `${LASTFM_API_BASE_URL}?method=chart.gettoptracks&limit=${limit}&api_key=${LASTFM_API_KEY}&format=json`;
  const data = await fetchJson<any>(url);
  const tracks = (data.tracks?.track ?? []).slice(0, limit).map((t: any) => ({
    title: t.name,
    artist: t.artist?.name ?? "",
    cover: t.image?.[t.image.length - 1]?.['#text'] || undefined,
  }));
  await CacheService.setItem(cacheKey, tracks, CACHE_TTL);
  return tracks;
}

export async function getLastfmTagTopTracks(
  tag: string,
  limit = 50
): Promise<ChartTrack[]> {
  const cacheKey = `${CACHE_PREFIX}${tag}:${limit}`;
  const cached = await CacheService.getItem<ChartTrack[]>(cacheKey);
  if (cached) return cached;

  const url = `${LASTFM_API_BASE_URL}?method=tag.gettoptracks&tag=${encodeURIComponent(
    tag
  )}&limit=${limit}&api_key=${LASTFM_API_KEY}&format=json`;
  const data = await fetchJson<any>(url);
  const tracks = (data.tracks?.track ?? [])
    .slice(0, limit)
    .map((t: any) => ({
      title: t.name,
      artist: t.artist?.name ?? "",
      cover: t.image?.[t.image.length - 1]?.['#text'] || undefined,
    }));
  await CacheService.setItem(cacheKey, tracks, CACHE_TTL);
  return tracks;
}

export default {
  getLastfmTopTracks,
  getLastfmTagTopTracks,
};

