import { Song, SongMetadata, Section, Line } from "@/types/song";
import { get } from "react-native/Libraries/TurboModule/TurboModuleRegistry";
import { SubLineClassifier } from "./parsing/song/SubLineClassifier";
import { parseSongLine } from "./parsing/song/SongLineParser";
import { parseChord } from "./parsing/song/chord/parseChord";
import { parseTabRow } from "./parsing/song/tab/parseTabRow";
import { rStripUnlessTab } from "./parsing/song/utils/strip";
import { RE_REPEAT, RE_CHORD_TAG } from "./parsing/song/utils/regex";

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
    if (!content) {
      console.error("No content found in tab data");
      return null;
    }

    // Split content into pre-intro and main parts
    const { preIntro, mainContent } = splitContentAtIntro(content);

    // Remove the footer section if it exists
    const cleanContent = removeFooterSection(mainContent);

    // Extract content sections
    const sections = extractSections(cleanContent);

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
 * Remove the footer section that's surrounded by asterisks
 * @param content The content string to process
 * @returns The content string with the footer section removed
 */
function removeFooterSection(content: string): string {
  // Look for a pattern of multiple asterisks followed by content and then multiple asterisks
  const footerRegex = /\*{3,}[\s\S]*?\*{3,}/;
  const footerMatch = content.match(footerRegex);

  if (footerMatch) {
    // Remove the footer section
    console.log("Found and removing footer section");
    return content.replace(footerRegex, "").trim();
  }

  return content;
}

/**
 * Split content into pre-intro and main content parts
 * @param content The full content string
 * @returns An object with preIntro and mainContent parts
 */
function splitContentAtIntro(content: string): {
  preIntro: string | null;
  mainContent: string;
} {
  // Find the first [Intro] section, could be uppercase or lowercase, could have extra spaces
  const introRegex = /\[Intro\s*\]/i;
  const introMatch = content.match(introRegex);

  if (introMatch) {
    const introIndex = introMatch.index || 0;
    console.log("Found intro at index:", introIndex);
    // Extract everything before the first [Intro]
    const preIntro = content.substring(0, introIndex).trim();
    // Extract everything from [Intro] onwards
    const mainContent = content.substring(introIndex);

    return {
      preIntro: preIntro.length > 0 ? preIntro : null,
      mainContent,
    };
  }

  console.log("No intro found in content.");
  return {
    preIntro: null,
    mainContent: content,
  };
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
 * Extract content sections from the tab data
 * @param content The content string to parse (should start from the first section)
 * @returns Array of parsed sections
 */
function extractSections(content: string): Section[] {
  const sections: Section[] = [];

  // If there's a content field, parse it into sections
  if (content) {
    // Find section titles by finding square brackets [] excluding the tags [ch], [/ch], [tab], [/tab]
    // The negative lookahead (?!(?:\/)?(?:ch|tab)) prevents matching [ch], [/ch], [tab], [/tab]
    const sectionRegex = /\[((?!(?:\/)?(?:ch|tab)).*?)\]/g;

    // Store all section matches for processing
    const sectionMatches: { index: number; title: string; length: number }[] =
      [];
    let match;

    // Find all section markers and store their positions
    while ((match = sectionRegex.exec(content)) !== null) {
      sectionMatches.push({
        index: match.index,
        title: match[1].trim(),
        length: match[0].length,
      });
    }

    // Process each section
    for (let i = 0; i < sectionMatches.length; i++) {
      const currentMatch = sectionMatches[i];
      const rawSectionName = currentMatch.title;
      const formattedSectionName = formatSectionTitle(rawSectionName);

      // Content starts after the section title bracket
      const startIndex = currentMatch.index + currentMatch.length;

      // Content ends right before the next section marker, or at the end of the content
      const endIndex =
        i < sectionMatches.length - 1
          ? sectionMatches[i + 1].index
          : content.length;

      // Extract this specific section's content, do not trim
      const sectionContent = content.substring(startIndex, endIndex);

      // Process the section and add it to our collection
      sections.push(processSection(formattedSectionName, sectionContent));
    }

    // If there are no section markers but there is content, create a default "Main" section, do not trim
    if (sections.length === 0 && content.trim()) {
      sections.push({
        name: "Main",
        lines: parseContentIntoLines(content),
        value: content,
      });
    }
  }

  return sections;
}

/**
 * Format section title according to requirements
 * @param title Raw section title
 * @returns Formatted section title
 */
function formatSectionTitle(title: string): string {
  // Split by spaces and hyphens, keeping the delimiters
  return title
    .split(/(\s+|-+)/)
    .map((part) => {
      // If this is a delimiter (space or hyphen), keep it as is
      if (part.match(/^\s+$/) || part === "-") {
        return part;
      }
      // Otherwise, capitalize the first letter and lowercase the rest
      if (part.length > 0) {
        return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      }
      return part;
    })
    .join("");
}

/**
 * Process a single section
 * @param name Formatted section name
 * @param content Section content
 * @returns Processed section object
 */
function processSection(name: string, content: string): Section {
  // Extract any instructions from the section name (e.g., "Verse 1 x2")
  let instructions: string | undefined;
  let cleanName = name;

  const instructionMatch = name.match(
    /\s+(\(?[xX]\d+\)?|\(\s*repeat\s*\d+\s*\))$/i
  );
  if (instructionMatch) {
    instructions = instructionMatch[1];
    cleanName = name.substring(0, instructionMatch.index);
  }

  return {
    name: cleanName.trim(),
    lines: parseContentIntoLines(content),
    value: content, // Store the raw content in the value field
    instructions: instructions,
  };
}

/**
 * Parse content string into lines
 * Handles [tab] tags as single lines and splits content outside of tags by newlines
 * Uses enhanced parsing logic from SongLineParser and SubLineClassifier
 */
function parseContentIntoLines(content: string): Line[] {
  const lines: Line[] = [];

  // Find all occurrences of content inside [tab] tags
  const tabRegex = /\[tab\]([\s\S]*?)\[\/tab\]/g;
  let match;
  let lastIndex = 0;

  // Process each tab section and content between tab sections
  while ((match = tabRegex.exec(content)) !== null) {
    // Process any content before the current [tab] tag
    if (match.index > lastIndex) {
      const contentBeforeTag = content.substring(lastIndex, match.index).trim();
      if (contentBeforeTag) {
        // Split non-tab content by newlines
        const contentLines = contentBeforeTag.split(/\r?\n/);
        for (const line of contentLines) {
          const trimmedLine = line.trim();
          if (trimmedLine) {
            lines.push(determineLineType(trimmedLine));
          }
        }
      }
    }

    // Process the content inside the [tab] tag as a single line
    const tabContent = match[1].trim();
    if (tabContent) {
      lines.push({ type: "tabs", content: tabContent });
    }

    // Update the lastIndex to continue after this [/tab] tag
    lastIndex = match.index + match[0].length;
  }

  // Process any remaining content after the last [/tab] tag
  if (lastIndex < content.length) {
    const remainingContent = content.substring(lastIndex).trim();
    if (remainingContent) {
      // Split non-tab content by newlines
      const contentLines = remainingContent.split(/\r?\n/);
      for (const line of contentLines) {
        const trimmedLine = line.trim();
        if (trimmedLine) {
          lines.push(determineLineType(trimmedLine));
        }
      }
    }
  }

  return lines;
}

/**
 * Determine the type of a line based on its content using the enhanced SubLineClassifier
 * @param line The line content to analyze
 * @returns A Line object with the appropriate type and content
 */
function determineLineType(line: string): Line {
  const kind = SubLineClassifier.classify(line);
  
  switch (kind) {
    case 'TAB':
      return { type: "tabs", content: line };
    
    case 'CHORD':
      return { type: "chords", content: line };
    
    case 'INSTRUCTION':
      return { type: "instruction", content: line };
    
    case 'MIXED':
      // For mixed lines, we default to lyrics but keep the chord tags for later parsing
      return { type: "lyrics", content: line };
    
    case 'LYRICS':
      return { type: "lyrics", content: line };
    
    case 'NOISE':
      // Treat noise as a miscellaneous line
      return { type: "misc", content: line };
    
    case 'UNKNOWN':
    default:
      // Default to lyrics for unknown content
      return { type: "lyrics", content: line };
  }
}
