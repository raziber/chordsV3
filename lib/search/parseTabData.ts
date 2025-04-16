import { Song, SongMetadata, Section, Line } from "@/types/song";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";

/**
 * Parse the raw tab data into a structured Song object
 * @param tabData The raw tab data from the API
 * @returns A structured Song object or null if parsing fails
 */
export function parseTabData(tabData: any): Song | null {
  if (!tabData) {
    console.error("No tab data to parse");
    return null;
  }

  try {
    // Extract metadata
    const metadata = extractMetadata(tabData);

    const content = getContent(tabData);

    // Extract pre intro content if available
    const preIntro = extractPreIntroContent(content);

    // Extract content sections
    const sections = extractSections(content);

    return {
      metadata,
      preIntro,
      sections,
      rawData: tabData, // Save original data for reference
    };
  } catch (error) {
    console.error("Error parsing tab data:", error);
    return null;
  }
}

/**
 * Get the content from the tab data
 * @param tabData The raw tab data from the API
 * @returns The content string or null if not found
 */
function getContent(tabData: any): string | null {
  if (tabData.tab_view.wiki_tab.content) {
    const contentStr =
      typeof tabData.tab_view.wiki_tab.content === "string"
        ? tabData.tab_view.wiki_tab.content
        : JSON.stringify(tabData.tab_view.wiki_tab.content);

    // Check if the content is empty or not
    if (contentStr.trim()) {
      return contentStr;
    }
  }
  console.log("No content found in tab data.");
  return null;
}

/**
 * Extract metadata from the tab data
 */
function extractMetadata(tabData: any): SongMetadata {
  const metadata: SongMetadata = {
    title: tabData.tab.song_name || "Unknown Title",
    artist: tabData.tab.artist_name || "Unknown Artist",
    sourceUrl: tabData.tab.tab_url || "",
    songId: tabData.tab.song_id || "",
    version: tabData.tab.version || "",
  };

  // Add other available fields
  if (tabData.tab.artist_id) metadata.artistId = tabData.tab.artist_id;
  if (tabData.tab.date) metadata.creationDate = tabData.tab.date;
  if (tabData.tab.date_update) metadata.updateDate = tabData.tab.date_update;
  if (tabData.tab.difficulty) metadata.difficulty = tabData.tab.difficulty;
  if (tabData.tab.tonality_name) metadata.key = tabData.tab.tonality_name;
  if (tabData.tab.type) metadata.type = tabData.tab.type;
  if (tabData.tab.votes) metadata.votes = tabData.tab.votes;
  if (tabData.tab.rating) metadata.rating = tabData.tab.rating;
  if (tabData.tab.artist_url) metadata.artistUrl = tabData.tab.artist_url;
  if (tabData.tab_view.meta.capo) metadata.capo = tabData.tab_view.meta.capo;

  if (tabData.tab_view.meta.tuning) {
    metadata.tuning = {
      name: tabData.tab_view.meta.tuning.name || "Standard",
      value: tabData.tab_view.meta.tuning.value || "E A D G B E",
      index: tabData.tab_view.meta.tuning.index || 1,
    };
  }

  // Extract additional metadata if available
  if (tabData.tab_view.wiki_tab.content) {
    extractAdditionalMetadata(tabData.tab_view.wiki_tab.content, metadata);
  }

  return metadata;
}

/**
 * Extract additional metadata from content
 */
function extractAdditionalMetadata(
  content: string,
  metadata: SongMetadata
): void {
  // More robust pattern for capo detection that handles various formats
  const capoMatch = content.match(
    /[Cc]apo(?:\s*(?::|on|at|is))?(?:\s*(?:on|at))?\s*(?:the\s*)?(\d+)(?:st|nd|rd|th)?(?:\s*(?:fret|position))?/i
  );

  if (capoMatch) {
    metadata.capo = parseInt(capoMatch[1], 10);
    console.log("Found capo at position:", metadata.capo);
  }

  const tuningMatch = content.match(
    /tuning:?\s*([A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+)/i
  );
  if (tuningMatch && metadata.tuning) {
    metadata.tuning.value = tuningMatch[1].trim();
  }

  const tempoMatch = content.match(/tempo:?\s*(\d+)/i);
  if (tempoMatch) {
    metadata.tempo = parseInt(tempoMatch[1], 10);
  }

  const timeSignatureMatch = content.match(/time:?\s*(\d+\/\d+)/i);
  if (timeSignatureMatch) {
    metadata.timeSignature = timeSignatureMatch[1];
  }
}

/**
 * @abstract Extract pre-intro content if available
 *
 * This function looks for a [Intro]] in the content string.
 * Anything before the first [Intro] is considered pre-intro content.
 * It returns the pre-intro content as a string or null if not found.
 */
function extractPreIntroContent(content: String): string | null {
  // Find the first [Intro] section, could be uppercase or lowercase, could have extra spaces
  const introRegex = /\[Intro\s*\]/i;
  const introMatch = content.match(introRegex);
  if (introMatch) {
    const introIndex = introMatch.index || -1;
    console.log("Found intro at index:", introIndex);
    // Extract everything before the first [Intro]
    return content.substring(0, introIndex).trim();
  }
}

/**
 * Extract content sections from the tab data
 */
function extractSections(tabData: any): Section[] {
  const sections: Section[] = [];

  // If there's a content field, parse it into sections
  if (tabData.content) {
    const contentStr =
      typeof tabData.content === "string"
        ? tabData.content
        : JSON.stringify(tabData.content);

    // Split content by common section headers (e.g., [Verse], [Chorus])
    const sectionRegex = /\[(.*?)\]/g;
    let sectionMatch;
    let lastIndex = 0;

    while ((sectionMatch = sectionRegex.exec(contentStr)) !== null) {
      const sectionName = sectionMatch[1].trim();
      const startIndex = sectionMatch.index + sectionMatch[0].length;

      // If this is not the first section, add the previous section content
      if (sectionMatch.index > 0 && lastIndex < sectionMatch.index) {
        const previousContent = contentStr
          .substring(lastIndex, sectionMatch.index)
          .trim();

        if (previousContent) {
          if (lastIndex === 0) {
            // This would be pre-intro content
            sections.push({
              name: "Pre-Intro",
              lines: parseContentIntoLines(previousContent),
            });
          } else {
            // Add content to the previous section
            const prevSection = sections[sections.length - 1];
            if (prevSection) {
              prevSection.lines = prevSection.lines.concat(
                parseContentIntoLines(previousContent)
              );
            }
          }
        }
      }

      // Find where the next section starts, or use the end of string
      const nextMatch = sectionRegex.exec(contentStr);
      let endIndex = nextMatch ? nextMatch.index : contentStr.length;
      sectionRegex.lastIndex = sectionMatch.index + 1; // Reset regex to find next section from current position

      const sectionContent = contentStr.substring(startIndex, endIndex).trim();

      sections.push({
        name: sectionName,
        lines: parseContentIntoLines(sectionContent),
      });

      lastIndex = endIndex;
    }

    // If there are no section markers but there is content
    if (sections.length === 0 && contentStr.trim()) {
      sections.push({
        name: "Main",
        lines: parseContentIntoLines(contentStr),
      });
    }
  }

  return sections;
}

/**
 * Parse content string into lines
 */
function parseContentIntoLines(content: string): Line[] {
  const lines: Line[] = [];
  const contentLines = content.split("\n");

  for (const line of contentLines) {
    const trimmedLine = line.trim();
    if (!trimmedLine) continue;

    // Try to determine line type
    if (trimmedLine.includes("|")) {
      // Likely a tab line
      lines.push({ type: "tabs", content: trimmedLine });
    } else if (
      /^[A-G][#b]?m?(aj)?[0-9]?(\s+[A-G][#b]?m?(aj)?[0-9]?)*$/.test(trimmedLine)
    ) {
      // Likely a chord line
      lines.push({ type: "chords", content: trimmedLine });
    } else if (
      trimmedLine.startsWith("*") ||
      trimmedLine.startsWith("(") ||
      /x\d+/i.test(trimmedLine)
    ) {
      // Likely an instruction
      lines.push({ type: "instruction", content: trimmedLine });
    } else {
      // Default to lyrics
      lines.push({ type: "lyrics", content: trimmedLine });
    }
  }

  return lines;
}
