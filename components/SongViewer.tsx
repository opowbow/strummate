import React, { useMemo } from 'react';
import { SongData } from '../types';
import { parseChordProLine, transposeChord } from '../utils/musicUtils';

interface SongViewerProps {
  song: SongData;
  transpose: number;
}

const SongViewer: React.FC<SongViewerProps> = ({ song, transpose }) => {
  
  // Extract all unique chords from the song to display in the header
  const uniqueChords = useMemo(() => {
    const chords = new Set<string>();
    song.sections.forEach(section => {
      section.lines.forEach(line => {
        const { segments } = parseChordProLine(line);
        segments.forEach(segment => {
          if (segment.chord) {
            chords.add(segment.chord);
          }
        });
      });
    });
    // Sort logic could be added here, but default insertion order is usually fine or alphabetical
    return Array.from(chords);
  }, [song]);

  const transposedUniqueChords = uniqueChords.map(c => transposeChord(c, transpose));

  return (
    <div className="w-full max-w-4xl mx-auto bg-surface rounded-2xl shadow-2xl overflow-hidden border border-gray-800">
      {/* Header Info */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 p-8 border-b border-gray-700">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{song.title}</h1>
        <div className="flex flex-wrap items-center gap-4 text-gray-400 mb-6">
          <span className="text-xl text-primary font-medium">{song.artist}</span>
          <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
          <span>Original Key: <span className="text-gray-200 font-mono">{song.key}</span></span>
          <span className="w-1.5 h-1.5 rounded-full bg-gray-600"></span>
          <span>{song.tempo}</span>
        </div>

        {/* Chords Used Section */}
        <div>
           <h2 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3">Chords Used</h2>
           <div className="flex flex-wrap gap-2">
             {transposedUniqueChords.length > 0 ? transposedUniqueChords.map((chord, idx) => (
               <div key={`${chord}-${idx}`} className="bg-gray-700/50 border border-gray-600 px-3 py-1.5 rounded-lg text-primary font-bold font-mono text-sm shadow-sm select-none">
                 {chord}
               </div>
             )) : (
               <span className="text-gray-500 italic text-sm">No chords detected</span>
             )}
           </div>
        </div>
      </div>

      {/* Song Content */}
      <div className="p-4 md:p-8 space-y-8 pb-32">
        {song.sections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-4">
            <h3 className="text-primary font-bold uppercase tracking-widest text-sm border-b border-gray-800 pb-2 mb-4">
              {section.title}
            </h3>
            
            <div className="font-mono text-lg space-y-6">
              {section.lines.map((line, lIdx) => {
                const { segments } = parseChordProLine(line);
                
                return (
                  <div key={lIdx} className="flex flex-wrap items-end leading-loose">
                    {segments.map((segment, segIdx) => {
                      const transposedChord = segment.chord ? transposeChord(segment.chord, transpose) : null;
                      
                      return (
                        <div key={segIdx} className="flex flex-col group mr-1">
                          {/* Chord Line */}
                          <div className="h-6 mb-1">
                             {transposedChord && (
                               <span className="text-primary font-bold text-base px-1 rounded bg-gray-800/50 group-hover:bg-primary/20 transition-colors cursor-default">
                                 {transposedChord}
                               </span>
                             )}
                          </div>
                          {/* Lyric Line */}
                          <span className="text-gray-300 whitespace-pre">
                            {segment.lyrics}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SongViewer;
