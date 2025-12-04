import { GoogleGenAI, Type } from "@google/genai";
import { SongData } from "../types";

// Initialize Gemini Client
// NOTE: In a real production app, you should proxy requests through a backend
// to avoid exposing the API Key if it's not restricted.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const fetchSongData = async (query: string): Promise<SongData> => {
  if (!apiKey) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const model = "gemini-2.5-flash";

  const prompt = `
    You are a professional musician and transcriber. 
    Search for the song "${query}". 
    Provide the lyrics and guitar chords in a structured format.
    
    IMPORTANT FORMATTING RULES:
    1. Use "ChordPro" style for the lines: Embed chords in square brackets IMMEDIATELY preceding the lyric syllable they are played on. 
       Example: "I [G]walked a[D]cross an [Em]empty land"
    2. REQUIRED: You MUST provide chords. If exact chords are unknown, estimate them in the correct key. Do not provide lyrics only.
    3. If there are no lyrics for a section (intro/solo), just put the chords in brackets, e.g., "[G] [D] [Em] [C]".
    4. Be accurate with chords (use 7ths, minors, etc. where appropriate).
    5. Divide the song into logical sections (Verse 1, Chorus, Bridge, etc.).
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Official song title" },
            artist: { type: Type.STRING, description: "Artist name" },
            key: { type: Type.STRING, description: "Original Key (e.g. G, Am)" },
            tempo: { type: Type.STRING, description: "Tempo description or BPM (e.g. 120 BPM, Moderate)" },
            sections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Section name (e.g. Verse 1)" },
                  lines: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING },
                    description: "Array of strings in ChordPro format. Example: 'I [Am]know you [G]well'" 
                  }
                },
                required: ["title", "lines"]
              }
            }
          },
          required: ["title", "artist", "key", "sections"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No data received from Gemini.");

    const data = JSON.parse(text) as SongData;
    return data;

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to fetch song. Please try again.");
  }
};
