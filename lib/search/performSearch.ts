import { SearchResult } from "@/types/search";
import { extractJsonFromHtml } from "./extractJsonFromHtml";

/**
 * Performs a search against the Ultimate Guitar API and parses the results
 * @param query The search query string
 * @returns A Promise resolving to parsed search results
 */
export const performSearch = async (query: string): Promise<SearchResult[]> => {
  if (!query) return [];

  try {
    console.log(`Performing search for: "${query}"`);

    // Encode the query for URL
    const encodedQuery = encodeURIComponent(query);

    // The URL for Ultimate Guitar search
    const searchUrl = `https://www.ultimate-guitar.com/search.php?search_type=title&value=${encodedQuery}`;

    // Fetch the search results
    const response = await fetch(searchUrl, {
      method: "GET",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      throw new Error(`Search request failed with status ${response.status}`);
    }

    // Get HTML content
    const html = await response.text();

    // Extract JSON from HTML
    const resultsJson = extractJsonFromHtml(html);

    if (!resultsJson) {
      return [];
    }

    // Parse JSON to get results
    const parsedResults: SearchResult[] = JSON.parse(resultsJson);

    console.log(`Found ${parsedResults.length} search results`);
    return parsedResults;
  } catch (error) {
    console.error("Error performing search:", error);
    return [];
  }
};
