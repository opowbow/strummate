export interface SongSection {
  title: string;
  lines: string[]; // Lines in ChordPro format e.g., "I [G]walked across an [C]empty land"
}

export interface SongData {
  title: string;
  artist: string;
  key: string;
  tempo: string;
  sections: SongSection[];
}

export interface ParsedSegment {
  chord: string | null;
  lyrics: string;
}

export interface ParsedLine {
  segments: ParsedSegment[];
}

// Gemini Types
export enum LoadingState {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
