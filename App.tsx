import React, { useState, useEffect, useRef } from 'react';
import SearchBar from './components/SearchBar';
import SongViewer from './components/SongViewer';
import Controls from './components/Controls';
import { fetchSongData } from './services/geminiService';
import { SongData, LoadingState } from './types';
import { Guitar, Music, AlertCircle } from 'lucide-react';

export default function App() {
  const [song, setSong] = useState<SongData | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [error, setError] = useState<string | null>(null);
  
  // Playback state
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(2);
  const [transpose, setTranspose] = useState(0);

  const scrollInterval = useRef<number | null>(null);

  const handleSearch = async (query: string) => {
    setLoadingState(LoadingState.LOADING);
    setError(null);
    setIsPlaying(false);
    setTranspose(0);
    
    try {
      const data = await fetchSongData(query);
      setSong(data);
      setLoadingState(LoadingState.SUCCESS);
    } catch (err: any) {
      setError(err.message || "Something went wrong");
      setLoadingState(LoadingState.ERROR);
    }
  };

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  // Auto-scroll logic
  useEffect(() => {
    if (isPlaying) {
      scrollInterval.current = window.setInterval(() => {
        // Speed formula: Move 1px every (20ms / speed factor)
        // Higher scrollSpeed = faster scroll
        window.scrollBy({ top: 1, behavior: 'auto' });
      }, 50 / scrollSpeed);
    } else {
      if (scrollInterval.current) {
        clearInterval(scrollInterval.current);
      }
    }

    return () => {
      if (scrollInterval.current) clearInterval(scrollInterval.current);
    };
  }, [isPlaying, scrollSpeed]);

  return (
    <div className="min-h-screen bg-background text-text font-sans">
      
      {/* Hero / Header Area (Only show large if no song loaded) */}
      <div className={`transition-all duration-500 ease-in-out px-4 ${song ? 'pt-8 pb-4' : 'pt-32 pb-12 flex flex-col items-center justify-center'}`}>
        <div className={`flex items-center gap-3 mb-6 ${song ? 'justify-center' : ''}`}>
          <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg shadow-orange-900/20">
            <Guitar className="text-white h-8 w-8" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">
            StrumMate
          </h1>
        </div>
        
        {!song && (
          <p className="text-gray-400 text-center max-w-md mb-8 text-lg">
            Your AI-powered companion for lyrics and chords. 
            Just type a song name and start playing.
          </p>
        )}

        <SearchBar onSearch={handleSearch} isLoading={loadingState === LoadingState.LOADING} />
      </div>

      {/* Main Content Area */}
      <main className="container mx-auto px-4 pb-32">
        
        {loadingState === LoadingState.ERROR && (
          <div className="max-w-2xl mx-auto bg-red-900/20 border border-red-800 text-red-200 p-4 rounded-xl flex items-center gap-3">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {loadingState === LoadingState.SUCCESS && song && (
          <SongViewer song={song} transpose={transpose} />
        )}

        {/* Empty State / Welcome graphics could go here */}
        {loadingState === LoadingState.IDLE && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mt-12 opacity-50">
             {['Accurate Chords', 'Smart Transposition', 'Auto-Scroll'].map((feat, i) => (
               <div key={i} className="bg-surface p-6 rounded-xl border border-gray-800 text-center">
                 <div className="w-10 h-10 bg-gray-800 rounded-full mx-auto mb-4 flex items-center justify-center text-primary font-bold">
                   {i + 1}
                 </div>
                 <h3 className="font-medium text-gray-300">{feat}</h3>
               </div>
             ))}
          </div>
        )}
      </main>

      {/* Sticky Footer Controls (Only if song is loaded) */}
      {song && (
        <Controls 
          isPlaying={isPlaying}
          onTogglePlay={togglePlay}
          scrollSpeed={scrollSpeed}
          onSpeedChange={setScrollSpeed}
          transpose={transpose}
          onTransposeChange={setTranspose}
          originalKey={song.key}
        />
      )}
    </div>
  );
}
