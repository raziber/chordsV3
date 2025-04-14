import { decode } from "html-entities";

/**
 * Extracts search results JSON from Ultimate Guitar HTML response
 * @param html HTML string from Ultimate Guitar search page
 * @returns JSON string of search results or null if extraction fails
 */
export const extractJsonFromHtml = (html: string): string | null => {
  try {
    // Look for data-content attribute with JSON data
    const dataContentMatch = html.match(/data-content="([^"]+)"/);

    if (!dataContentMatch || !dataContentMatch[1]) {
      console.log("No data-content attribute found in HTML");
      return null;
    }

    // Use the html-entities library to decode only the extracted JSON string
    const decodedJson = decode(dataContentMatch[1]);
    console.log("Found and decoded JSON data");

    try {
      // Parse the JSON to extract the results array
      const parsedJson = JSON.parse(decodedJson);

      // Check if we have the expected structure from json_test.txt
      if (parsedJson?.store?.page?.data?.results) {
        console.log(
          `Found ${parsedJson.store.page.data.results.length} search results`
        );

        // Save just the results array
        const searchResults = parsedJson.store.page.data.results;
        return JSON.stringify(searchResults, null, 2);
      } else {
        console.log(
          "JSON found but doesn't contain expected results structure"
        );
        return decodedJson;
      }
    } catch (parseError) {
      console.error("Error parsing JSON:", parseError);
      return decodedJson;
    }
  } catch (error) {
    console.error("Error extracting JSON data:", error);
    return null;
  }
};
