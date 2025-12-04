const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLAT_TO_SHARP: { [key: string]: string } = {
  'Db': 'C#', 'Eb': 'D#', 'Gb': 'F#', 'Ab': 'G#', 'Bb': 'A#',
  'Cb': 'B', 'Fb': 'E'
};

/**
 * Normalizes a note to its sharp equivalent for consistent math.
 */
function normalizeNote(note: string): string {
  return FLAT_TO_SHARP[note] || note;
}

/**
 * Transposes a single root note by a given number of semitones.
 */
function transposeRoot(root: string, semitones: number): string {
  const normalized = normalizeNote(root);
  const index = NOTES.indexOf(normalized);
  if (index === -1) return root; // Unknown note, return as is

  let newIndex = (index + semitones) % 12;
  if (newIndex < 0) newIndex += 12;

  return NOTES[newIndex];
}

/**
 * Transposes a complex chord string (e.g., "Am7", "G/B", "F#m").
 */
export const transposeChord = (chord: string, semitones: number): string => {
  if (semitones === 0) return chord;

  // Split slash chords (e.g., G/B)
  if (chord.includes('/')) {
    const parts = chord.split('/');
    return parts.map(part => transposeChord(part, semitones)).join('/');
  }

  // Regex to separate Root from Suffix (e.g., "F#" and "m7")
  // Matches: A-G, optional # or b
  const match = chord.match(/^([A-G][#b]?)(.*)$/);
  if (!match) return chord;

  const [, root, suffix] = match;
  const newRoot = transposeRoot(root, semitones);
  
  return `${newRoot}${suffix}`;
};

/**
 * Parses a ChordPro line into renderable segments.
 * Input: "I [G]walked across"
 * Output: [{chord: null, lyrics: "I "}, {chord: "G", lyrics: "walked across"}]
 */
import { ParsedLine, ParsedSegment } from '../types';

export const parseChordProLine = (line: string): ParsedLine => {
  const segments: ParsedSegment[] = [];
  
  // Split by '[' to find start of chords
  const parts = line.split('[');
  
  parts.forEach((part, index) => {
    if (index === 0) {
      // The first part is usually lyrics before the first chord
      if (part.length > 0) {
        segments.push({ chord: null, lyrics: part });
      }
    } else {
      // Subsequent parts start with a chord ending with ']'
      const closeBracketIndex = part.indexOf(']');
      if (closeBracketIndex !== -1) {
        const chord = part.substring(0, closeBracketIndex);
        const lyrics = part.substring(closeBracketIndex + 1);
        segments.push({ chord, lyrics });
      } else {
        // Malformed, treat as lyrics
        segments.push({ chord: null, lyrics: '[' + part });
      }
    }
  });

  return { segments };
};
