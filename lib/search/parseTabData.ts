import {
  Song,
  SongMetadata,
  Section,
  Line,
  ChordPosition,
  TabString,
  TabNote,
  LineModifiers,
  ParsingError,
  ChordShape,
} from "@/types/song";

/**
 * Parse the raw tab data into a structured Song object following the 7-stage parsing specification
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

    // Stage 1: Pre-Intro and Song Part Split
    const { preIntro, songPart } = splitPreIntroAndSongPart(content);

    // Stage 2: Section Splitting
    const sections = parseSections(songPart);

    // Extract chord shapes from applicature data
    const chordShapes = extractChordShapes(tabData);

    return {
      metadata,
      preIntro,
      sections,
      chordShapes,
      rawData: tabData,
    };
  } catch (error) {
    console.error("Error parsing tab data:", error);
    return null;
  }
}

/**
 * Stage 1: Split content into pre-intro and song part
 * Find the first [Intro] tag and split content accordingly
 */
function splitPreIntroAndSongPart(content: string): {
  preIntro: string | null;
  songPart: string;
} {
  // Search for first [Intro] tag (case insensitive, whitespace insensitive)
  const introRegex = /\[\s*intro\s*\]/i;
  const introMatch = content.match(introRegex);

  if (introMatch && introMatch.index !== undefined) {
    const preIntroContent = content.substring(0, introMatch.index).trim();
    const songPartContent = content.substring(introMatch.index);

    return {
      preIntro: preIntroContent.length > 0 ? preIntroContent : null,
      songPart: songPartContent,
    };
  }

  // No intro found, entire content is song part
  return {
    preIntro: null,
    songPart: content,
  };
}

/**
 * Stage 2: Split song part into sections based on section titles
 * Section titles are lines containing only square-bracketed tags (except [tab], [/tab], [ch], [/ch])
 */
function parseSections(songPart: string): Section[] {
  const sections: Section[] = [];

  // Find section titles - any line with only bracketed content, excluding specific tags
  const sectionTitleRegex =
    /^\s*\[\s*(?!(?:\/)?(?:tab|ch)\s*\])([^\]]+)\]\s*$/gim;

  const sectionMatches: Array<{
    title: string;
    index: number;
    length: number;
  }> = [];
  let match;

  while ((match = sectionTitleRegex.exec(songPart)) !== null) {
    sectionMatches.push({
      title: match[1].trim(),
      index: match.index,
      length: match[0].length,
    });
  }

  // Process each section
  for (let i = 0; i < sectionMatches.length; i++) {
    const currentMatch = sectionMatches[i];
    const nextMatch = sectionMatches[i + 1];

    const sectionTitle = normalizeSectionTitle(currentMatch.title);
    const startIndex = currentMatch.index + currentMatch.length;
    const endIndex = nextMatch ? nextMatch.index : songPart.length;

    const sectionContent = songPart.substring(startIndex, endIndex);
    try {
      const section = parseSection(sectionTitle, sectionContent);
      sections.push(section);
    } catch (error) {
      console.error(`Error parsing section "${sectionTitle}":`, error);

      // Create parsing error for potential AI recovery
      const parsingError = createParsingError(
        "InvalidSection",
        `[${sectionTitle}]\n${sectionContent}`,
        `Fix this song section so it can be parsed correctly. The section title should be in square brackets and the content should contain valid lyrics, chords, or tabs:`
      );

      // For now, just log the error - in the future, call recoverWithAI(parsingError)
      console.warn("Section parsing failed, AI recovery could be attempted");
    }
  }

  // If no sections found but content exists, create a default section
  if (sections.length === 0 && songPart.trim()) {
    const section = parseSection("Main", songPart);
    sections.push(section);
  }

  return sections;
}

/**
 * Normalize section title (trim and proper capitalization)
 */
function normalizeSectionTitle(title: string): string {
  return title
    .split(/(\s+|-+)/)
    .map((part) => {
      if (part.match(/^\s+$/) || part === "-") {
        return part;
      }
      if (part.length > 0) {
        return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
      }
      return part;
    })
    .join("");
}

/**
 * Parse a single section into lines
 */
function parseSection(title: string, content: string): Section {
  // Stage 3: Line Splitting
  const rawLines = splitIntoLines(content);

  // Process each line through the remaining stages
  const lines: Line[] = [];

  for (const rawLine of rawLines) {
    try {
      const parsedLine = parseLineContent(rawLine);
      lines.push(parsedLine);
    } catch (error) {
      console.error(`Error parsing line: "${rawLine}"`, error);

      // Create parsing error for potential AI recovery
      const parsingError = createParsingError(
        "GeneralParsingError",
        rawLine,
        `Fix this line from a guitar tab so it can be parsed correctly. It should contain valid lyrics, chords in [ch][/ch] tags, or tab notation:`
      );

      // For now, just log the error - in the future, call recoverWithAI(parsingError)
      console.warn("Line parsing failed, AI recovery could be attempted");
    }
  }

  return {
    name: title,
    lines,
    value: content,
  };
}

/**
 * Stage 3: Split content into lines
 * Lines are either content in [tab]...[/tab] blocks or standalone lines split by newlines
 */
function splitIntoLines(content: string): string[] {
  const lines: string[] = [];
  const tabRegex = /\[tab\]([\s\S]*?)\[\/tab\]/g;

  let lastIndex = 0;
  let match;

  while ((match = tabRegex.exec(content)) !== null) {
    // Add content before this tab block (split by newlines)
    if (match.index > lastIndex) {
      const beforeTabContent = content.substring(lastIndex, match.index);
      const beforeTabLines = beforeTabContent
        .split(/\r?\n/)
        .filter((line) => line.trim());
      lines.push(...beforeTabLines);
    }

    // Add the tab block content as a single line
    const tabContent = match[1];
    if (tabContent.trim()) {
      lines.push(`[tab]${tabContent}[/tab]`);
    }

    lastIndex = match.index + match[0].length;
  }

  // Add remaining content after last tab block
  if (lastIndex < content.length) {
    const remainingContent = content.substring(lastIndex);
    const remainingLines = remainingContent
      .split(/\r?\n/)
      .filter((line) => line.trim());
    lines.push(...remainingLines);
  }

  return lines;
}

/**
 * Parse a single line through stages 4-7
 */
function parseLineContent(rawLine: string): Line {
  // Stage 4: SubLine Splitting
  let subLines: string[];
  let isTabBlock = false;

  if (rawLine.startsWith("[tab]") && rawLine.endsWith("[/tab]")) {
    // Extract content from tab block and split by newlines
    const tabContent = rawLine.slice(5, -6); // Remove [tab] and [/tab]
    subLines = tabContent.split(/\r?\n/).filter((line) => line.trim());
    isTabBlock = true;
  } else {
    // Single line content
    subLines = [rawLine];
  }

  // Stage 5: SubLine Comment Extraction
  const { processedSubLines, modifiers } = extractModifiers(subLines);

  // Stage 6: SubLine Classification and Stage 7: Line Object Construction
  return constructLineObject(processedSubLines, modifiers, isTabBlock);
}

/**
 * Stage 5: Extract comments/modifiers from sublines
 */
function extractModifiers(subLines: string[]): {
  processedSubLines: string[];
  modifiers: LineModifiers;
} {
  const modifiers: LineModifiers = {};
  const processedSubLines: string[] = [];

  for (let subLine of subLines) {
    // Check for repeat patterns at the end of the line
    const repeatMatch = subLine.match(
      /(.*?)\s+(x\d+|times?\s+\d+|repeat\s+\d+\s+times?|play\s+\d+\s+times?)\s*$/i
    );

    if (repeatMatch) {
      const cleanSubLine = repeatMatch[1].trim();
      const repeatText = repeatMatch[2];

      // Extract repeat number
      const numberMatch = repeatText.match(/\d+/);
      if (numberMatch) {
        modifiers.repeat = parseInt(numberMatch[0], 10);
      }

      processedSubLines.push(cleanSubLine);
    } else {
      processedSubLines.push(subLine);
    }
  }

  return { processedSubLines, modifiers };
}

/**
 * Stage 6 & 7: Classify sublines and construct line object
 */
function constructLineObject(
  subLines: string[],
  modifiers: LineModifiers,
  isTabBlock: boolean
): Line {
  const chords: ChordPosition[] = [];
  const tabs: TabString[] = [];
  let lyrics = "";

  if (isTabBlock) {
    // Process tab block content
    const { extractedChords, extractedTabs, extractedLyrics } =
      parseTabBlock(subLines);
    chords.push(...extractedChords);
    tabs.push(...extractedTabs);
    lyrics = extractedLyrics;
  } else {
    // Process single line
    const line = subLines[0] || "";

    if (isChordLine(line)) {
      // Line contains only chords
      const extractedChords = extractChordsFromLine(line, 0);
      chords.push(...extractedChords);
    } else if (isTabLine(line)) {
      // Line is a tab line
      const tabString = parseTabLine(line);
      if (tabString) {
        tabs.push(tabString);
      }
    } else {
      // Line is lyrics
      lyrics = line;
    }
  }

  // Determine if this is a bar line (only chords, no lyrics or tabs)
  const is_bar_line = lyrics === "" && tabs.length === 0 && chords.length > 0;

  return {
    modifiers,
    tabs,
    chords,
    lyrics,
    is_bar_line,
  };
}

/**
 * Parse content within a [tab] block
 */
function parseTabBlock(subLines: string[]): {
  extractedChords: ChordPosition[];
  extractedTabs: TabString[];
  extractedLyrics: string;
} {
  const chords: ChordPosition[] = [];
  const tabs: TabString[] = [];
  let lyrics = "";

  for (const subLine of subLines) {
    if (isChordLine(subLine)) {
      const lineChords = extractChordsFromLine(subLine, lyrics.length);
      chords.push(...lineChords);
    } else if (isTabLine(subLine)) {
      const tabString = parseTabLine(subLine);
      if (tabString) {
        tabs.push(tabString);
      }
    } else if (subLine.trim()) {
      // Treat as lyrics - append with space if lyrics already exist
      if (lyrics) {
        lyrics += " " + subLine;
      } else {
        lyrics = subLine;
      }
    }
  }

  return {
    extractedChords: chords,
    extractedTabs: tabs,
    extractedLyrics: lyrics,
  };
}

/**
 * Check if a line contains only chords and pipes
 */
function isChordLine(line: string): boolean {
  // Remove [ch] and [/ch] tags and check if only chords and pipes remain
  const cleanLine = line.replace(/\[ch\]|\[\/ch\]/g, "").trim();

  // If line contains [ch] tags, it's definitely a chord line
  if (line.includes("[ch]") && line.includes("[/ch]")) {
    return true;
  }

  // Check if consists only of chord patterns and pipes/spaces
  const chordPattern =
    /^[A-G][#b]?(?:maj|min|m|dim|aug|sus[24]?|add\d+|\d+)*(?:\s*\|\s*[A-G][#b]?(?:maj|min|m|dim|aug|sus[24]?|add\d+|\d+)*)*\s*\|?\s*$/;

  // Also check for common chord progressions without pipes
  const simpleChordPattern =
    /^[A-G][#b]?(?:maj|min|m|dim|aug|sus[24]?|add\d+|\d+)*(?:\s+[A-G][#b]?(?:maj|min|m|dim|aug|sus[24]?|add\d+|\d+)*)*\s*$/;

  return chordPattern.test(cleanLine) || simpleChordPattern.test(cleanLine);
}

/**
 * Check if a line is a tab line
 */
function isTabLine(line: string): boolean {
  const trimmed = line.trim();

  // Check if starts with a note (guitar string) followed by pipe
  const notePattern = /^[A-Ga-g][#b]?\|/;
  if (!notePattern.test(trimmed)) {
    return false;
  }

  // Check if contains tab characters and ends with pipe
  const tabChars = /[-0-9xghprt>~s\/\\PM TR N|()]/;
  const endsWithPipe = trimmed.endsWith("|");

  return tabChars.test(trimmed) && endsWithPipe;
}

/**
 * Extract chords from a chord line with their center positions
 */
function extractChordsFromLine(
  line: string,
  lyricsOffset: number = 0
): ChordPosition[] {
  const chords: ChordPosition[] = [];
  const taggedChordRegex = /\[ch\]([^[\]]+?)\[\/ch\]/g;

  let match;
  let visualIndex = 0;
  let lastMatchEnd = 0;

  while ((match = taggedChordRegex.exec(line)) !== null) {
    const chordText = match[1].trim();

    // Visible characters between the last tag and current one
    const segment = line.slice(lastMatchEnd, match.index);
    visualIndex += segment.length;

    // Center position based only on visual characters
    const centerPosition = lyricsOffset + visualIndex + chordText.length / 2;
    chords.push({ chord: chordText, position: centerPosition });

    // Advance visual index by chord length (not tag length)
    visualIndex += chordText.length;
    lastMatchEnd = taggedChordRegex.lastIndex;
  }

  // If no chords found, fallback to plain chord matching
  if (chords.length === 0) {
    const plainChordRegex =
      /[A-G][#b]?(?:maj|min|m|dim|aug|sus[24]?|add\d+|\d+)*/g;

    while ((match = plainChordRegex.exec(line)) !== null) {
      const chord = match[0];
      const position = lyricsOffset + (match.index || 0);
      chords.push({ chord, position });
    }
  }

  return chords;
}

/**
 * Parse a tab line into a TabString object
 */
function parseTabLine(line: string): TabString | null {
  const trimmed = line.trim();

  // Extract string name (first character(s) before pipe)
  const stringMatch = trimmed.match(/^([A-Ga-g][#b]?)\|/);
  if (!stringMatch) {
    return null;
  }

  const stringName = stringMatch[1];
  const tabContent = trimmed.substring(stringMatch[0].length);

  // Remove trailing pipe if present
  const cleanTabContent = tabContent.endsWith("|")
    ? tabContent.slice(0, -1)
    : tabContent;

  // Extract notes/frets with their positions
  const notes: TabNote[] = [];
  const tabRegex = /(\d+|[xghprt~s\/\\()]|br|pb|pbr|PM|TR|N)/gi;
  let noteMatch;

  while ((noteMatch = tabRegex.exec(cleanTabContent)) !== null) {
    const fret = noteMatch[0];
    const position = noteMatch.index || 0;

    notes.push({ fret, position });
  }

  return {
    string: stringName,
    length: cleanTabContent.length,
    notes,
  };
}

/**
 * Get the content from the tab data
 */
function getContent(tabData: any): string | null {
  if (tabData.tab_view?.wiki_tab?.content) {
    const contentStr =
      typeof tabData.tab_view.wiki_tab.content === "string"
        ? tabData.tab_view.wiki_tab.content
        : JSON.stringify(tabData.tab_view.wiki_tab.content);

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
    title: tabData.tab?.song_name || "Unknown Title",
    artist: tabData.tab?.artist_name || "Unknown Artist",
    sourceUrl: tabData.tab?.tab_url || "",
    songId: tabData.tab?.song_id || "",
    version: tabData.tab?.version || "",
  };

  // Add other available fields
  if (tabData.tab?.artist_id) metadata.artistId = tabData.tab.artist_id;
  if (tabData.tab?.date) metadata.creationDate = tabData.tab.date;
  if (tabData.tab?.date_update) metadata.updateDate = tabData.tab.date_update;
  if (tabData.tab?.difficulty) metadata.difficulty = tabData.tab.difficulty;
  if (tabData.tab?.tonality_name) metadata.key = tabData.tab.tonality_name;
  if (tabData.tab?.type) metadata.type = tabData.tab.type;
  if (tabData.tab?.votes) metadata.votes = tabData.tab.votes;
  if (tabData.tab?.rating) metadata.rating = tabData.tab.rating;
  if (tabData.tab?.artist_url) metadata.artistUrl = tabData.tab.artist_url;
  if (tabData.tab_view?.meta?.capo) metadata.capo = tabData.tab_view.meta.capo;

  if (tabData.tab_view?.meta?.tuning) {
    metadata.tuning = {
      name: tabData.tab_view.meta.tuning.name || "Standard",
      value: tabData.tab_view.meta.tuning.value || "E A D G B E",
      index: tabData.tab_view.meta.tuning.index || 1,
    };
  }

  // Extract additional metadata if available
  if (tabData.tab_view?.wiki_tab?.content) {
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
  // Capo detection
  const capoMatch = content.match(
    /[Cc]apo(?:\s*(?::|on|at|is))?(?:\s*(?:on|at))?\s*(?:the\s*)?(\d+)(?:\s*(?:fret|position))?/i
  );

  if (capoMatch) {
    metadata.capo = parseInt(capoMatch[1], 10);
  }

  // Tuning detection
  const tuningMatch = content.match(
    /tuning:?\s*([A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+\s*[A-Ga-g#b]+)/i
  );
  if (tuningMatch && metadata.tuning) {
    metadata.tuning.value = tuningMatch[1].trim();
  }

  // Tempo detection
  const tempoMatch = content.match(/tempo:?\s*(\d+)/i);
  if (tempoMatch) {
    metadata.tempo = parseInt(tempoMatch[1], 10);
  }

  // Time signature detection
  const timeSignatureMatch = content.match(/time:?\s*(\d+\/\d+)/i);
  if (timeSignatureMatch) {
    metadata.timeSignature = timeSignatureMatch[1];
  }
}

/**
 * AI-powered error recovery for parsing failures
 * This function would be called when parsing fails and needs external AI assistance
 */
async function recoverWithAI(error: ParsingError): Promise<string | null> {
  // TODO: Implement AI recovery mechanism
  // This would send the error.rawText and error.prompt to an AI service
  // to fix or normalize the content so the existing parser can process it

  console.warn(`AI recovery needed for ${error.errorType}: ${error.rawText}`);
  console.warn(`Suggested prompt: ${error.prompt}`);

  // For now, return null to indicate recovery failed
  // In a real implementation, this would call an AI service
  return null;
}

/**
 * Create a parsing error object for AI recovery
 */
function createParsingError(
  errorType: ParsingError["errorType"],
  rawText: string,
  customPrompt?: string
): ParsingError {
  const defaultPrompts = {
    UnclosedTag:
      "Fix any unclosed or malformed [tab], [/tab], [ch], or [/ch] tags in this content so it can be parsed correctly:",
    InvalidChordLine:
      "Fix this chord line to follow proper chord notation (e.g., G, Am, D7, etc.) separated by spaces or pipes:",
    MalformedTabBlock:
      "Fix this tab block to have proper guitar tab format with string names (E, A, D, G, B, E) followed by pipes and fret numbers:",
    InvalidSection:
      "Fix this section to have a proper section title in square brackets (e.g., [Verse 1], [Chorus]) followed by content:",
    GeneralParsingError:
      "Fix any formatting issues in this guitar tab content so it can be parsed correctly:",
  };

  return {
    errorType,
    rawText,
    prompt: customPrompt || defaultPrompts[errorType],
  };
}

/**
 * Extract chord shapes from the applicature field in Ultimate Guitar data
 */
function extractChordShapes(
  tabData: any
): Record<string, ChordShape[]> | undefined {
  if (!tabData.applicature || typeof tabData.applicature !== "object") {
    return undefined;
  }

  const chordShapes: Record<string, ChordShape[]> = {};

  for (const [chordName, shapes] of Object.entries(tabData.applicature)) {
    if (Array.isArray(shapes)) {
      chordShapes[chordName] = shapes.map((shape: any) => ({
        id: shape.id || "",
        frets: shape.frets || [],
        fingers: shape.fingers || [],
        type: shape.type || "MAJOR",
        baseDisplayNote: shape.baseDisplayNote || "",
        fret: shape.fret || 0,
        listCapos: shape.listCapos || [],
        noteIndex: shape.noteIndex || 0,
        notes: shape.notes || [],
      }));
    }
  }

  return Object.keys(chordShapes).length > 0 ? chordShapes : undefined;
}
