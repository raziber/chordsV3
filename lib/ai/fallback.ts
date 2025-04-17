import OpenAI from 'openai';
import { ParsedSongLine } from '../search/parsing/song/SongLineParser';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY, // Using environment variable for API key
});

/**
 * Uses OpenAI to parse song content that couldn't be parsed by regular parsers
 * 
 * @param raw The raw text content that needs to be parsed
 * @returns A ParsedSongLine object with the AI's interpretation
 */
export const aiFallback = async (raw: string): Promise<ParsedSongLine> => {
  // If not in production or API key not available, return simple fallback
  if (process.env.NODE_ENV === 'test' || !process.env.OPENAI_API_KEY) {
    return { misc: [raw] };
  }

  try {
    const { choices } = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      temperature: 0.2,
      messages: [
        {
          role: 'system',
          content: `You are an expert chord-sheet and tablature parser. 
Your job is to analyze raw song content and return a structured JSON representation.
Identify chords, lyrics, tabs, chord bars, and section instructions.
Return ONLY valid JSON matching the ParsedSongLine interface without any explanation.`
        },
        {
          role: 'user',
          content: raw
        },
      ],
    });

    // Extract and parse the AI response
    const content = choices[0].message.content;
    if (content) {
      return JSON.parse(content);
    }

    // Fallback if no content
    return { misc: [raw] };
  } catch (error) {
    console.error('AI fallback error:', error);
    // If there's an error with the AI service, return simple fallback
    return { misc: [raw] };
  }
};