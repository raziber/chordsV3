import { extractJsonFromHtml } from "./extractJsonFromHtml";
import { parseTabData } from "./parseTabData";
import { Song } from "@/types/song";

/**
 * Custom extractor function for tab data that extracts only store.page.data from the response
 * @param parsedJson The parsed JSON object from the response
 * @returns The store.page.data object or null if not available
 */
const tabDataExtractor = (parsedJson: any): any => {
  if (parsedJson?.store?.page?.data) {
    console.log("Successfully extracted store.page.data from tab response");
    return parsedJson.store.page.data;
  } else {
    console.warn("Could not find store.page.data in the response");
    return null;
  }
};

/**
 * Fetches tab data from a specific tab URL and processes it into a structured Song object
 * @param tabUrl The URL of the tab to fetch
 * @returns Promise that resolves to a structured Song object or null if unsuccessful
 */
export const fetchTabData = async (tabUrl: string): Promise<Song | null> => {
  try {
    console.log("Fetching tab data from:", tabUrl);

    // Check if we have a valid URL
    if (!tabUrl || !tabUrl.startsWith("http")) {
      console.error("Invalid tab URL:", tabUrl);
      return null;
    }

    const response = await fetch(tabUrl);

    if (!response.ok) {
      throw new Error(`Tab request failed with status ${response.status}`);
    }

    // Get the HTML content
    const htmlContent = await response.text();
    console.log("Received HTML response for tab data");

    // Extract JSON data from HTML using our custom extractor
    const extractedJson = extractJsonFromHtml(htmlContent, tabDataExtractor);

    if (!extractedJson) {
      console.warn("No tab data JSON found in the response");
      return null;
    }

    let rawData: any = null;

    // Parse the JSON string into an object
    try {
      rawData = JSON.parse(extractedJson);
    } catch (parseError) {
      console.error("Error parsing tab data JSON:", parseError);
      return null;
    }

    // Process the raw data into our structured Song format
    const song = parseTabData(rawData);

    if (song) {
      console.log("Successfully processed tab data into structured format");
      // Make sure source URL is included in metadata
      if (!song.metadata.sourceUrl) {
        song.metadata.sourceUrl = tabUrl;
      }
    } else {
      console.error("Failed to process tab data into structured format");
    }

    return song;
  } catch (err) {
    console.error("Error fetching tab data:", err);
    return null;
  }
};
