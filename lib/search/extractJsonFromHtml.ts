import { decode } from "html-entities";

/**
 * Extracts JSON data from Ultimate Guitar HTML response
 * @param html HTML string from Ultimate Guitar page
 * @param customExtractor Optional function to extract specific data from the parsed JSON
 * @returns JSON string of extracted data or null if extraction fails
 */
export const extractJsonFromHtml = (
  html: string,
  customExtractor?: (parsedJson: any) => any
): string | null => {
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
      // Parse the JSON
      const parsedJson = JSON.parse(decodedJson);

      // If a custom extractor is provided, use it to extract the data
      if (customExtractor) {
        const extractedData = customExtractor(parsedJson);
        return JSON.stringify(extractedData, null, 2);
      }

      // Default behavior for search results
      if (parsedJson?.store?.page?.data?.results) {
        console.log(
          `Found ${parsedJson.store.page.data.results.length} search results`
        );

        // Save just the results array
        const searchResults = parsedJson.store.page.data.results;
        return JSON.stringify(searchResults, null, 2);
      } else {
        console.log(
          "JSON found but doesn't contain expected results structure, returning full JSON"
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
