import React from 'react';
import { Compass } from 'lucide-react';

interface StoryModalProps {
  level: number;
  lore: string;
  onStart: () => void;
  isLoading: boolean;
}

export const StoryModal: React.FC<StoryModalProps> = ({ level, lore, onStart, isLoading }) => {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border-2 border-amber-600/50 max-w-lg w-full p-8 rounded-lg shadow-[0_0_50px_rgba(217,119,6,0.2)] text-center relative overflow-hidden">
        
        {/* Decorative corner accents */}
        <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-amber-500"></div>
        <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-amber-500"></div>
        <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-amber-500"></div>
        <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-amber-500"></div>

        <h2 className="text-3xl font-bold text-amber-500 mb-2 fancy-font">{level}-Sektor</h2>
        <div className="w-16 h-1 bg-amber-500 mx-auto mb-6"></div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center space-y-4 py-8">
            <Compass className="w-12 h-12 text-cyan-400 animate-spin" />
            <p className="text-cyan-200 animate-pulse">Yulduzli xaritalar o'rganilmoqda...</p>
          </div>
        ) : (
          <>
            <p className="text-lg text-slate-300 leading-relaxed italic mb-8 font-serif">
              "{lore}"
            </p>
            <button 
              onClick={onStart}
              className="px-8 py-3 bg-gradient-to-r from-amber-700 to-amber-600 text-white font-bold rounded hover:from-amber-600 hover:to-amber-500 transition-all transform hover:scale-105 shadow-lg border border-amber-400/30"
            >
              Sayohatni Boshlash
            </button>
          </>
        )}
      </div>
    </div>
  );
};