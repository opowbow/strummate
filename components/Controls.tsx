import React from 'react';
import { Play, Pause, ChevronUp, ChevronDown, Minus, Plus, Settings } from 'lucide-react';

interface ControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  scrollSpeed: number;
  onSpeedChange: (speed: number) => void;
  transpose: number;
  onTransposeChange: (val: number) => void;
  originalKey: string;
}

const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  onTogglePlay,
  scrollSpeed,
  onSpeedChange,
  transpose,
  onTransposeChange,
  originalKey
}) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface/95 backdrop-blur-md border-t border-gray-800 p-4 pb-6 z-50 shadow-2xl">
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Playback Controls */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button
            onClick={onTogglePlay}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold text-white transition-all transform hover:scale-105 ${
              isPlaying ? 'bg-secondary hover:bg-emerald-600' : 'bg-primary hover:bg-amber-600'
            }`}
          >
            {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            {isPlaying ? 'Stop Scroll' : 'Auto Scroll'}
          </button>
          
          <div className="flex items-center gap-2 flex-1 md:flex-none">
            <span className="text-xs text-muted uppercase font-bold tracking-wider">Speed</span>
            <input
              type="range"
              min="1"
              max="10"
              value={scrollSpeed}
              onChange={(e) => onSpeedChange(Number(e.target.value))}
              className="w-24 md:w-32 accent-primary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
            />
          </div>
        </div>

        {/* Transpose Controls */}
        <div className="flex items-center gap-2 bg-gray-800/50 p-2 rounded-xl border border-gray-700">
          <div className="flex flex-col items-center px-2">
            <span className="text-[10px] text-muted uppercase tracking-wider font-bold">Key</span>
            <span className="text-primary font-bold">{originalKey || '?'}</span>
          </div>
          <div className="h-8 w-px bg-gray-700 mx-1"></div>
          <div className="flex items-center gap-1">
             <button 
              onClick={() => onTransposeChange(transpose - 1)}
              className="p-2 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
              title="Transpose Down"
            >
              <Minus size={18} />
            </button>
            <div className="flex flex-col items-center w-12">
               <span className="font-mono font-bold text-lg leading-none">
                 {transpose > 0 ? `+${transpose}` : transpose}
               </span>
               <span className="text-[10px] text-muted">Semi</span>
            </div>
            <button 
              onClick={() => onTransposeChange(transpose + 1)}
              className="p-2 hover:bg-gray-700 rounded-lg text-gray-300 hover:text-white transition-colors"
              title="Transpose Up"
            >
              <Plus size={18} />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Controls;
