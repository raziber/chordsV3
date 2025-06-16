/**
 * Song Resolver Utility
 *
 * This utility resolves song metadata (name + artist) from external APIs
 * to UltimateGuitar URLs using the existing search functionality.
 */

import { SearchResult, TabResult } from "@/types/search";
import { extractJsonFromHtml } from "./search/extractJsonFromHtml";
import { filterResults } from "./search/filterUtils";

// ========================================
// INTERFACES
// ========================================

export interface SongMetadata {
  songName: string;
  artistName: string;
  album?: string;
  year?: number;
  duration?: string;
  genre?: string;
}

export interface UGSongMatch {
  success: boolean;
  song?: {
    id: string;
    song_name: string;
    artist_name: string;
    tab_url: string;
    votes: number;
    type: string;
    rating?: number;
    difficulty?: string;
  };
  confidence: number; // 0-1 scale of how confident the match is
  searchQuery: string;
  alternativeMatches?: UGSongMatch["song"][];
  error?: string;
}

export interface ResolverOptions {
  exactMatch?: boolean; // Only return if exact match found
  minVotes?: number; // Minimum votes threshold
  preferredTypes?: string[]; // Preferred tab types (e.g., ['Chords', 'Tab'])
  maxAlternatives?: number; // Max number of alternative matches to return
}

export interface BatchResolverResult {
  songs: Array<{
    input: SongMetadata;
    result: UGSongMatch | null;
    error?: string;
  }>;
  totalTime: number;
  successCount: number;
  failureCount: number;
  averageTimePerSong: number;
}

// ========================================
// SONG RESOLVER CLASS
// ========================================

export class SongResolver {
  private static readonly DEFAULT_OPTIONS: ResolverOptions = {
    exactMatch: false,
    minVotes: 0,
    preferredTypes: ["Chords", "Tab"],
    maxAlternatives: 3,
  };

  // Simple in-memory cache for resolved songs
  private static cache = new Map<
    string,
    { result: UGSongMatch; timestamp: number }
  >();
  private static readonly CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  /**
   * Generate cache key for a song
   */
  private static getCacheKey(metadata: SongMetadata): string {
    return `${metadata.artistName.toLowerCase()}|${metadata.songName.toLowerCase()}`;
  }

  /**
   * Check if cached result is still valid
   */
  private static isValidCache(timestamp: number): boolean {
    return Date.now() - timestamp < this.CACHE_TTL;
  }
  /**
   * Resolve song metadata to UltimateGuitar URL
   */
  static async resolveSong(
    metadata: SongMetadata,
    options: ResolverOptions = {}
  ): Promise<UGSongMatch> {
    const opts = { ...this.DEFAULT_OPTIONS, ...options };

    console.log("🔍 SongResolver.resolveSong() called with:", {
      metadata,
      options: opts,
    });

    // Check cache first
    const cacheKey = this.getCacheKey(metadata);
    const cached = this.cache.get(cacheKey);

    if (cached && this.isValidCache(cached.timestamp)) {
      console.log("⚡ Found cached result, returning immediately");
      console.log(`🏁 Cache hit result:`, {
        success: cached.result.success,
        confidence: cached.result.confidence,
        songFound: cached.result.song?.song_name,
        url: cached.result.song?.tab_url,
      });
      return cached.result;
    }

    if (cached) {
      console.log("🗑️ Cache expired, removing old entry");
      this.cache.delete(cacheKey);
    }

    try {
      // Try different search strategies
      const searchStrategies = this.generateSearchQueries(metadata);
      console.log("📝 Generated search strategies:", searchStrategies);

      for (const [index, query] of searchStrategies.entries()) {
        console.log(
          `🔎 Trying search strategy ${index + 1}/${
            searchStrategies.length
          }: "${query}"`
        );

        const result = await this.searchAndMatch(query, metadata, opts);
        console.log(`📊 Strategy ${index + 1} result:`, {
          success: result.success,
          confidence: result.confidence,
          songFound: result.song?.song_name,
          error: result.error,
        });
        if (result.success && result.confidence >= 0.7) {
          console.log(
            `✅ Found high-confidence match (${(
              result.confidence * 100
            ).toFixed(1)}%) on strategy ${index + 1}`
          );

          // Cache successful result
          this.cache.set(cacheKey, { result, timestamp: Date.now() });
          console.log("💾 Cached result for future requests");

          return result;
        }

        // If we found a decent match but not great, keep it as backup
        if (result.success && result.confidence >= 0.5 && !result.error) {
          console.log(
            `⚠️ Found decent match (${(result.confidence * 100).toFixed(
              1
            )}%) on strategy ${index + 1}, continuing search...`
          );
          // Continue searching but remember this as fallback
          if (index === searchStrategies.length - 1) {
            console.log(
              "📋 Returning fallback result as it's the last strategy"
            );

            // Cache fallback result too
            this.cache.set(cacheKey, { result, timestamp: Date.now() });
            console.log("💾 Cached fallback result");

            return result; // Last strategy, return what we have
          }
        }
      }

      console.log("❌ No suitable matches found across all strategies");
      return {
        success: false,
        confidence: 0,
        searchQuery: searchStrategies[0],
        error: "No suitable match found",
      };
    } catch (error) {
      console.error("💥 Exception in SongResolver.resolveSong():", error);
      return {
        success: false,
        confidence: 0,
        searchQuery: `${metadata.artistName} ${metadata.songName}`,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
  /**
   * Generate different search query strategies
   */
  private static generateSearchQueries(metadata: SongMetadata): string[] {
    const { songName, artistName } = metadata;
    console.log("🏗️ Generating search queries for:", { songName, artistName });
    const queries: string[] = [];

    // Strategy 1: Artist + Song (most common and most likely to succeed)
    queries.push(`${artistName} ${songName}`);

    // Strategy 2: Clean up common issues (often needed for special characters)
    const cleanArtist = this.cleanSearchTerm(artistName);
    const cleanSong = this.cleanSearchTerm(songName);
    if (cleanArtist !== artistName || cleanSong !== songName) {
      queries.push(`${cleanArtist} ${cleanSong}`);
    }

    // Strategy 3: Song + Artist (alternative order)
    queries.push(`${songName} ${artistName}`);

    // Strategy 4: Exact match with quotes (less common to succeed)
    queries.push(`"${artistName}" "${songName}"`);

    // Strategy 5: Just song name (last resort)
    queries.push(songName);

    const uniqueQueries = queries.filter(
      (q, index, arr) => arr.indexOf(q) === index
    ); // Remove duplicates
    console.log("📝 Final search queries:", uniqueQueries);
    return uniqueQueries;
  }

  /**
   * Clean search terms by removing common problematic characters
   */
  private static cleanSearchTerm(term: string): string {
    return term
      .replace(/\([^)]*\)/g, "") // Remove parentheses content
      .replace(/\[[^\]]*\]/g, "") // Remove bracket content
      .replace(/feat\.|ft\.|featuring/gi, "") // Remove featuring
      .replace(/&/g, "and") // Replace & with and
      .replace(/[^\w\s]/g, " ") // Remove special characters
      .replace(/\s+/g, " ") // Normalize spaces
      .trim();
  }
  /**
   * Search UG and find the best match
   */
  private static async searchAndMatch(
    query: string,
    originalMetadata: SongMetadata,
    options: ResolverOptions
  ): Promise<UGSongMatch> {
    console.log(`🔎 Starting searchAndMatch for query: "${query}"`);

    try {
      const searchResults = await this.performUGSearch(query);
      console.log(
        `📋 Got ${searchResults?.length || 0} search results from UG`
      );

      if (!searchResults || searchResults.length === 0) {
        console.log("❌ No search results found");
        return {
          success: false,
          confidence: 0,
          searchQuery: query,
          error: "No search results found",
        };
      }
      console.log(
        "🏷️ Raw search results:",
        searchResults.map((r) => ({
          song_name: r.song_name,
          artist_name: r.artist_name,
          votes: r.votes,
          type: r.type,
          tab_url: r.tab_url ? r.tab_url.substring(0, 50) + "..." : "no URL",
          isPro: r.tab_url?.startsWith("https://www.ultimate-guitar.com/pro"),
          isOfficial: r.type === "Official",
        }))
      );

      // Filter and score matches
      const scoredMatches = searchResults
        .map((result) => {
          const confidence = this.calculateMatchConfidence(
            result,
            originalMetadata
          );
          console.log(
            `📊 Scoring result "${result.song_name}" by "${
              result.artist_name
            }": ${(confidence * 100).toFixed(1)}%`
          );
          return {
            result,
            confidence,
          };
        })
        .filter((match) => {
          const passed = match.confidence > 0.3;
          if (!passed) {
            console.log(
              `❌ Filtered out "${match.result.song_name}" (confidence: ${(
                match.confidence * 100
              ).toFixed(1)}%)`
            );
          }
          return passed;
        })
        .sort((a, b) => b.confidence - a.confidence);

      console.log(
        `✅ Found ${scoredMatches.length} matches above confidence threshold`
      );

      if (scoredMatches.length === 0) {
        console.log("❌ No confident matches found");
        return {
          success: false,
          confidence: 0,
          searchQuery: query,
          error: "No confident matches found",
        };
      }

      const bestMatch = scoredMatches[0];
      console.log(
        `🏆 Best match: "${bestMatch.result.song_name}" by "${
          bestMatch.result.artist_name
        }" (${(bestMatch.confidence * 100).toFixed(1)}%)`
      );

      const alternatives = scoredMatches
        .slice(1, (options.maxAlternatives || 3) + 1)
        .map((match) => this.convertToUGSong(match.result));

      console.log(`📝 Found ${alternatives.length} alternative matches`);

      return {
        success: true,
        song: this.convertToUGSong(bestMatch.result),
        confidence: bestMatch.confidence,
        searchQuery: query,
        alternativeMatches: alternatives.length > 0 ? alternatives : undefined,
      };
    } catch (error) {
      console.error(
        `💥 Exception in searchAndMatch for query "${query}":`,
        error
      );
      return {
        success: false,
        confidence: 0,
        searchQuery: query,
        error: error instanceof Error ? error.message : "Search failed",
      };
    }
  }
  /**
   * Perform UG search using existing search infrastructure
   */
  private static async performUGSearch(query: string): Promise<SearchResult[]> {
    console.log(`🌐 Performing UG search for: "${query}"`);

    const encodedSearchTerm = encodeURIComponent(query.trim());
    const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&page=1&value=${encodedSearchTerm}`;

    console.log(`🔗 Search URL: ${searchUrl}`);

    try {
      console.log("📡 Making fetch request to UG...");
      const response = await fetch(searchUrl);

      console.log(
        `📊 Response status: ${response.status} ${response.statusText}`
      );

      if (!response.ok) {
        throw new Error(`Search request failed with status ${response.status}`);
      }

      console.log("📄 Getting HTML content...");
      const htmlContent = await response.text();
      console.log(`📏 HTML content length: ${htmlContent.length} characters`);

      console.log("🔍 Extracting JSON from HTML...");
      const extractedJsonString = extractJsonFromHtml(htmlContent);

      if (!extractedJsonString) {
        console.log("❌ No JSON data found in search response");
        throw new Error("No JSON data found in search response");
      }

      console.log(
        `📝 Extracted JSON string length: ${extractedJsonString.length} characters`
      ); // Debug: Log first 200 characters of extracted JSON (reduced for performance)
      console.log(
        "🔍 JSON preview:",
        extractedJsonString.substring(0, 200) + "..."
      );
      console.log("🔧 Parsing JSON...");

      const parsedJson = JSON.parse(extractedJsonString);

      // Debug: Log the actual JSON structure
      console.log("🔍 Raw JSON keys:", Object.keys(parsedJson || {}));

      // Check if we got the full structure or just the results array
      let rawResults: any[] = [];
      let notFound = false;

      if (Array.isArray(parsedJson)) {
        // We got just the results array
        console.log("📋 Got results array directly");
        rawResults = parsedJson;
      } else if (parsedJson?.store?.page?.data) {
        // We got the full structure
        console.log("📋 Got full JSON structure");
        if (parsedJson.store?.page?.data?.results) {
          console.log("🏪 Store keys:", Object.keys(parsedJson.store));
          console.log("📄 Page keys:", Object.keys(parsedJson.store.page));
          console.log("📊 Data keys:", Object.keys(parsedJson.store.page.data));
          rawResults = parsedJson.store.page.data.results;
          notFound = parsedJson.store.page.data.not_found === true;
        }
      } else {
        // Unknown structure, log it
        console.log("❓ Unknown JSON structure:", parsedJson);
      }

      console.log("📋 Parsed JSON analysis:", {
        isArray: Array.isArray(parsedJson),
        hasStore: !!parsedJson?.store,
        hasPage: !!parsedJson?.store?.page,
        hasData: !!parsedJson?.store?.page?.data,
        hasResults: !!parsedJson?.store?.page?.data?.results,
        notFound: notFound,
        resultsCount: rawResults.length || 0,
      });

      console.log(`📦 Raw results count: ${rawResults.length}`);

      if (notFound) {
        console.log("❌ UG returned 'not found' flag");
        return [];
      }
      console.log("🔄 Filtering results...");

      const filteredResults = filterResults(rawResults);
      console.log(`✅ Filtered results count: ${filteredResults.length}`);
      // Debug: Show what was filtered out
      const proUrlCount = rawResults.filter((r) =>
        r.tab_url?.startsWith("https://www.ultimate-guitar.com/pro")
      ).length;
      const proTypeCount = rawResults.filter((r) => r.type === "Pro").length;
      const officialCount = rawResults.filter(
        (r) => r.type === "Official"
      ).length;
      const filteredCount = rawResults.length - filteredResults.length;

      console.log(
        `🚫 Filtering summary: Removed ${filteredCount} results (${proUrlCount} pro URLs, ${proTypeCount} pro types, ${officialCount} official)`
      );

      if (filteredResults.length > 0) {
        console.log(
          "✅ Remaining results after filtering:",
          filteredResults.map((r) => ({
            song_name: r.song_name,
            artist_name: r.artist_name,
            votes: r.votes,
            type: r.type,
            isPro: r.tab_url?.startsWith("https://www.ultimate-guitar.com/pro"),
            isOfficial: r.type === "Official",
          }))
        );
      }

      return filteredResults;
    } catch (error) {
      console.error("💥 Exception in performUGSearch:", error);
      throw error;
    }
  }
  /**
   * Calculate confidence score for a match
   */
  private static calculateMatchConfidence(
    result: SearchResult,
    originalMetadata: SongMetadata
  ): number {
    const resultSong = (result.song_name || "").toLowerCase();
    const resultArtist = (result.artist_name || "").toLowerCase();
    const originalSong = originalMetadata.songName.toLowerCase();
    const originalArtist = originalMetadata.artistName.toLowerCase();

    console.log(
      `🎯 Calculating confidence for: "${result.song_name}" by "${result.artist_name}"`
    );
    console.log(
      `📊 Comparing with original: "${originalMetadata.songName}" by "${originalMetadata.artistName}"`
    );

    let confidence = 0;
    const scoreBreakdown: string[] = [];

    // Exact matches get high scores
    if (resultSong === originalSong) {
      confidence += 0.5;
      scoreBreakdown.push("Exact song match (+0.5)");
    } else if (
      resultSong.includes(originalSong) ||
      originalSong.includes(resultSong)
    ) {
      confidence += 0.3;
      scoreBreakdown.push("Partial song match (+0.3)");
    } else {
      const songSimilarity = this.stringSimilarity(resultSong, originalSong);
      if (songSimilarity > 0.8) {
        confidence += 0.4;
        scoreBreakdown.push(
          `High song similarity (+0.4, ${(songSimilarity * 100).toFixed(1)}%)`
        );
      }
    }

    if (resultArtist === originalArtist) {
      confidence += 0.4;
      scoreBreakdown.push("Exact artist match (+0.4)");
    } else if (
      resultArtist.includes(originalArtist) ||
      originalArtist.includes(resultArtist)
    ) {
      confidence += 0.25;
      scoreBreakdown.push("Partial artist match (+0.25)");
    } else {
      const artistSimilarity = this.stringSimilarity(
        resultArtist,
        originalArtist
      );
      if (artistSimilarity > 0.8) {
        confidence += 0.3;
        scoreBreakdown.push(
          `High artist similarity (+0.3, ${(artistSimilarity * 100).toFixed(
            1
          )}%)`
        );
      }
    }

    // Bonus for vote count (popular tabs are more likely correct)
    const votes = result.votes || 0;
    if (votes > 100) {
      confidence += 0.1;
      scoreBreakdown.push(`High votes bonus (+0.1, ${votes} votes)`);
    } else if (votes > 50) {
      confidence += 0.05;
      scoreBreakdown.push(`Medium votes bonus (+0.05, ${votes} votes)`);
    }

    // Penalty for very low votes
    if (votes < 10) {
      confidence -= 0.1;
      scoreBreakdown.push(`Low votes penalty (-0.1, ${votes} votes)`);
    }
    const finalConfidence = Math.max(0, Math.min(1, confidence));
    console.log(`🎯 Final confidence: ${(finalConfidence * 100).toFixed(1)}%`);

    return finalConfidence;
  }

  /**
   * Simple string similarity calculation
   */
  private static stringSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;

    if (longer.length === 0) return 1.0;

    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  private static levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1)
      .fill(null)
      .map(() => Array(str1.length + 1).fill(null));

    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;

    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }

    return matrix[str2.length][str1.length];
  }

  /**
   * Convert SearchResult to UGSong format
   */
  private static convertToUGSong(result: SearchResult): UGSongMatch["song"] {
    return {
      id: result.song_id?.toString() || "",
      song_name: result.song_name || "",
      artist_name: result.artist_name || "",
      tab_url: result.tab_url || "",
      votes: result.votes || 0,
      type: result.type || "",
      rating: result.rating,
      difficulty: result.difficulty,
    };
  }

  /**
   * Clear the cache (useful for testing or memory management)
   */
  static clearCache(): void {
    this.cache.clear();
    console.log("🗑️ Song resolver cache cleared");
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; entries: string[] } {
    return {
      size: this.cache.size,
      entries: Array.from(this.cache.keys()),
    };
  }
  /**
   * Resolve multiple songs in parallel for playlist generation
   * This is much more efficient than resolving songs one by one
   */
  static async resolveBatch(
    songs: SongMetadata[],
    options: {
      maxConcurrent?: number; // Max parallel requests to avoid overwhelming the server
      timeoutMs?: number; // Timeout per individual song
      retryFailures?: boolean; // Retry failed songs once
    } = {}
  ): Promise<BatchResolverResult> {
    const startTime = Date.now();
    const maxConcurrent = options.maxConcurrent || 5; // Conservative default
    const timeoutMs = options.timeoutMs || 10000; // 10 second timeout per song

    console.log(
      `[SongResolver] Starting batch resolution of ${songs.length} songs (max ${maxConcurrent} concurrent)`
    );

    const results: BatchResolverResult["songs"] = [];
    const batches: SongMetadata[][] = [];

    // Split into batches to control concurrency
    for (let i = 0; i < songs.length; i += maxConcurrent) {
      batches.push(songs.slice(i, i + maxConcurrent));
    }

    let successCount = 0;
    let failureCount = 0;

    for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
      const batch = batches[batchIndex];
      console.log(
        `[SongResolver] Processing batch ${batchIndex + 1}/${batches.length} (${
          batch.length
        } songs)`
      );

      const batchPromises = batch.map(async (song, index) => {
        try {
          // Add timeout to individual song resolution
          const result = await Promise.race([
            SongResolver.resolveSong(song),
            new Promise<never>((_, reject) =>
              setTimeout(() => reject(new Error("Timeout")), timeoutMs)
            ),
          ]);

          if (result.success) {
            successCount++;
          } else {
            failureCount++;
          }

          return {
            input: song,
            result: result,
            error: undefined,
          };
        } catch (error) {
          failureCount++;
          const errorMessage =
            error instanceof Error ? error.message : "Unknown error";
          console.warn(
            `[SongResolver] Failed to resolve "${song.songName}" by ${song.artistName}: ${errorMessage}`
          );

          return {
            input: song,
            result: null,
            error: errorMessage,
          };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);

      // Small delay between batches to be respectful to the server
      if (batchIndex < batches.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
    }

    const totalTime = Date.now() - startTime;
    const averageTimePerSong = totalTime / songs.length;

    console.log(
      `[SongResolver] Batch resolution complete: ${successCount} success, ${failureCount} failed, ${totalTime}ms total (${averageTimePerSong.toFixed(
        0
      )}ms avg per song)`
    );

    // Retry failed songs if requested
    if (options.retryFailures && failureCount > 0) {
      const failedSongs = results
        .filter((r) => !r.result || !r.result.success)
        .map((r) => r.input);
      console.log(
        `[SongResolver] Retrying ${failedSongs.length} failed songs...`
      );
      const retryResults = await SongResolver.resolveBatch(failedSongs, {
        ...options,
        retryFailures: false, // Don't retry again
      });

      // Update results with retry outcomes
      let retryIndex = 0;
      for (let i = 0; i < results.length; i++) {
        if (!results[i].result || !results[i].result!.success) {
          if (retryIndex < retryResults.songs.length) {
            results[i] = retryResults.songs[retryIndex];
            retryIndex++;
          }
        }
      }

      // Update counters
      successCount = results.filter((r) => r.result?.success).length;
      failureCount = results.length - successCount;
    }

    return {
      songs: results,
      totalTime,
      successCount,
      failureCount,
      averageTimePerSong,
    };
  }
  /**
   * Helper method to resolve songs for playlist generation
   * Returns only successful results with clean data structure
   */
  static async resolveForPlaylist(
    songs: SongMetadata[],
    options?: {
      maxConcurrent?: number;
      timeoutMs?: number;
      requireHighConfidence?: boolean; // Only return high-confidence matches
    }
  ): Promise<
    Array<{
      title: string;
      artist: string;
      url: string;
      confidence: number;
      resolveTime: number;
    }>
  > {
    const batchResult = await this.resolveBatch(songs, options);

    return batchResult.songs
      .filter((s) => s.result?.success)
      .map((s) => ({
        title: s.input.songName,
        artist: s.input.artistName,
        url: s.result!.song!.tab_url,
        confidence: s.result!.confidence,
        resolveTime: 0, // We don't track individual resolve times in batch mode
      }))
      .filter((s) =>
        options?.requireHighConfidence ? s.confidence >= 0.8 : true
      );
  }
}

// ========================================
// CONVENIENCE FUNCTIONS
// ========================================

/**
 * Quick resolve function for simple cases
 */
export async function resolveSongToUG(
  songName: string,
  artistName: string,
  options?: ResolverOptions
): Promise<UGSongMatch> {
  console.log("🚀 resolveSongToUG() called with:", {
    songName,
    artistName,
    options,
  });

  const startTime = Date.now();
  const result = await SongResolver.resolveSong(
    { songName, artistName },
    options
  );
  const endTime = Date.now();

  console.log(`⏱️ Resolution completed in ${endTime - startTime}ms`);
  console.log("🏁 Final result:", {
    success: result.success,
    confidence: result.confidence,
    songFound: result.song?.song_name,
    artistFound: result.song?.artist_name,
    url: result.song?.tab_url,
    votes: result.song?.votes,
    error: result.error,
  });

  return result;
}

/**
 * Batch resolve multiple songs
 */
export async function resolveSongsToUG(
  songs: SongMetadata[],
  options?: ResolverOptions
): Promise<UGSongMatch[]> {
  const results: UGSongMatch[] = [];

  for (const song of songs) {
    try {
      const result = await SongResolver.resolveSong(song, options);
      results.push(result);

      // Add small delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 100));
    } catch (error) {
      results.push({
        success: false,
        confidence: 0,
        searchQuery: `${song.artistName} ${song.songName}`,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return results;
}
