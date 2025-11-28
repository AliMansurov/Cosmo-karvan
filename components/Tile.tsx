import React from 'react';
import { TileData, TileType } from '../types';
import { Star, Zap } from 'lucide-react';

interface TileProps {
  data: TileData;
  onClick: () => void;
}

export const Tile: React.FC<TileProps> = ({ data, onClick }) => {
  const { type, rotation, isLit, isSource, isSink } = data;

  // Styles
  const baseClass = "w-full h-full relative transition-transform duration-300 ease-out cursor-pointer border border-indigo-900/50 hover:bg-indigo-900/30";
  const litClass = isLit ? "shadow-[0_0_15px_rgba(34,211,238,0.6)] z-10" : "";
  
  // SVG Path generation based on type
  const strokeColor = isLit ? "#22d3ee" : (isSource || isSink ? "#fbbf24" : "#4b5563"); // Cyan if lit, Gold if endpoint, Gray otherwise
  const strokeWidth = isLit ? "8" : "6"; // Thicker if lit
  
  let svgPath = "";

  // Coordinates: 0,0 is top-left. 100,100 is bottom-right. Center is 50,50.
  // Connections: N(50,0), E(100,50), S(50,100), W(0,50)
  
  switch (type) {
    case TileType.Straight:
      svgPath = "M 50 0 L 50 100";
      break;
    case TileType.Corner:
      svgPath = "M 50 0 L 50 50 L 100 50";
      break;
    case TileType.Tee:
      svgPath = "M 50 0 L 50 100 M 50 50 L 100 50";
      break;
    case TileType.Cross:
      svgPath = "M 50 0 L 50 100 M 0 50 L 100 50";
      break;
    default:
      svgPath = "";
  }

  // Geometric decorations (Samarkand style)
  const patternOpacity = isLit ? 0.3 : 0.1;

  return (
    <div 
      className={`aspect-square relative ${isLit ? 'bg-indigo-900/40' : 'bg-slate-900'} overflow-hidden rounded-sm`}
      onClick={onClick}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 pointer-events-none" style={{ opacity: patternOpacity }}>
        <svg viewBox="0 0 100 100" className="w-full h-full stroke-amber-500/30 fill-none" strokeWidth="0.5">
            <circle cx="50" cy="50" r="30" />
            <path d="M 0 0 L 100 100 M 100 0 L 0 100" />
        </svg>
      </div>

      {/* The Rotating Pipe Layer */}
      <div 
        className={`${baseClass} ${litClass}`}
        style={{ transform: `rotate(${rotation}deg)` }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
           {/* Inner glow for pipe with animation */}
           {isLit && (
             <>
               {/* Static Glow */}
               <path d={svgPath} stroke="#22d3ee" strokeWidth="12" strokeLinecap="round" strokeOpacity="0.2" fill="none" />
               {/* Animated Current */}
               <path 
                 d={svgPath} 
                 stroke="#a5f3fc" 
                 strokeWidth="4" 
                 strokeLinecap="round" 
                 fill="none" 
                 strokeDasharray="10 15"
                 className="animate-flow"
               />
             </>
           )}
           
           {/* Main Pipe Body */}
           <path d={svgPath} stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round" fill="none" className="transition-colors duration-500" />
           
           {/* Joint detail */}
           {type !== TileType.Empty && (
             <circle cx="50" cy="50" r="8" fill={isLit ? "#22d3ee" : "#1e293b"} stroke={strokeColor} strokeWidth="2" />
           )}
        </svg>
      </div>

      {/* Icons for Source/Sink (Static, do not rotate with tile) */}
      {isSource && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <Star className="text-amber-400 w-6 h-6 animate-pulse fill-amber-400" />
        </div>
      )}
      {isSink && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
          <div className={`w-8 h-8 rounded-full border-2 ${isLit ? 'border-cyan-400 bg-cyan-900/50 animate-ping' : 'border-red-500 bg-red-900/20'}`}></div>
        </div>
      )}
    </div>
  );
};