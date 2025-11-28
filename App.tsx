import React, { useState, useEffect, useCallback } from 'react';
import { generateLevel, updateLitStatus } from './gameLogic';
import { TileData, GameState } from './types';
import { Tile } from './components/Tile';
import { StoryModal } from './components/StoryModal';
import { generateLevelLore, getHintFromAI } from './services/gemini';
import { RotateCcw, HelpCircle, Sparkles, Rocket } from 'lucide-react';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    level: 1,
    gridSize: 5,
    tiles: [],
    moves: 0,
    status: 'intro',
    lore: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [isWarping, setIsWarping] = useState(false);
  const [isWinning, setIsWinning] = useState(false);

  // Initialize Level
  const initLevel = useCallback(async (levelNum: number) => {
    setIsLoading(true);
    
    // Switch to intro state immediately so the StoryModal takes over (in loading mode)
    // This prevents the old level or victory screen from showing during loading
    setGameState(prev => ({
      ...prev,
      level: levelNum,
      status: 'intro',
      lore: '',
    }));
    
    // Reset warp state to allow the modal to appear
    setIsWarping(false); 
    
    // Increase grid size slightly every 3 levels
    const size = Math.min(8, 4 + Math.floor((levelNum - 1) / 3)); 
    
    // 1. Generate Lore
    const loreText = await generateLevelLore(levelNum);
    
    // 2. Generate Grid
    let newGrid = generateLevel(size);
    // Initial light calculation
    const res = updateLitStatus(newGrid);

    setGameState({
      level: levelNum,
      gridSize: size,
      tiles: res.grid,
      moves: 0,
      status: 'intro', // Keep as intro until user clicks Start
      lore: loreText,
    });
    setHint(null);
    setIsLoading(false);
  }, []);

  // First Load
  useEffect(() => {
    initLevel(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Rotation
  const handleTileClick = (r: number, c: number) => {
    // Block input if we are in intro, already won (waiting), or currently animating a win
    if (gameState.status !== 'playing' || isWinning) return;
    
    const newTiles = [...gameState.tiles];
    const tile = { ...newTiles[r][c] };
    
    tile.rotation = (tile.rotation + 90) % 360;
    newTiles[r][c] = tile;

    // Recalculate Logic
    const { grid, won } = updateLitStatus(newTiles);

    if (won) {
      // 1. Show the completed connection immediately
      setIsWinning(true);
      setGameState(prev => ({
        ...prev,
        tiles: grid,
        moves: prev.moves + 1,
        // Keep status as 'playing' briefly so user sees the flow
        status: 'playing' 
      }));

      // 2. Delay the victory modal by 2 seconds
      setTimeout(() => {
        setGameState(prev => ({
          ...prev,
          status: 'won'
        }));
        setIsWinning(false);
      }, 2000);

    } else {
      // Normal move
      setGameState(prev => ({
        ...prev,
        tiles: grid,
        moves: prev.moves + 1,
        status: 'playing'
      }));
    }
  };

  const handleNextLevel = () => {
    if (isWarping) return; // Prevent double clicks
    
    setIsWarping(true);
    // Immediately hide the victory screen by changing status
    setGameState(prev => ({ ...prev, status: 'loading_next' }));

    // Wait for animation before actually changing level data
    setTimeout(() => {
        initLevel(gameState.level + 1);
    }, 800);
  };

  const handleGetHint = async () => {
    if (isHintLoading || hint) return;
    setIsHintLoading(true);
    const hintText = await getHintFromAI(gameState.tiles);
    setHint(hintText);
    setIsHintLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-[url('https://picsum.photos/1920/1080?grayscale&blur=2')] bg-cover bg-center relative overflow-hidden">
      {/* Overlay for consistent dark theme */}
      <div className="absolute inset-0 bg-slate-950/90 z-0"></div>

      {/* Main Content Container with Warp Effect */}
      <div className={`relative z-10 w-full max-w-4xl px-4 py-8 flex flex-col items-center h-full transition-all duration-300 ${isWarping ? 'warp-active' : ''}`}>
        
        {/* Header */}
        <header className="w-full flex justify-between items-center mb-8 border-b border-white/10 pb-4">
          <div>
            <h1 className="text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-amber-500 font-bold fancy-font tracking-wider">
              SAMOVIY KARVON
            </h1>
            <p className="text-cyan-400/80 text-sm mt-1">{gameState.level}-Sektor • Harakatlar: {gameState.moves}</p>
          </div>
          <button 
            onClick={() => initLevel(gameState.level)}
            className="p-2 text-slate-400 hover:text-white transition-colors"
            title="Sektorni qayta yuklash"
          >
            <RotateCcw className="w-6 h-6" />
          </button>
        </header>

        {/* Game Area */}
        <main className="flex flex-col md:flex-row gap-8 items-start justify-center w-full">
          
          {/* The Grid */}
          <div className="relative">
             <div 
               className="grid gap-1 bg-slate-900/50 p-2 rounded-lg border border-indigo-500/30 shadow-2xl backdrop-blur-sm"
               style={{ 
                 gridTemplateColumns: `repeat(${gameState.gridSize}, minmax(0, 1fr))`,
                 width: 'min(90vw, 600px)',
                 height: 'min(90vw, 600px)'
               }}
             >
               {gameState.tiles.map((row, r) => (
                 row.map((tile, c) => (
                   <Tile 
                     key={tile.id} 
                     data={tile} 
                     onClick={() => handleTileClick(r, c)} 
                   />
                 ))
               ))}
             </div>
             
             {/* Hint Button */}
             <div className="absolute -bottom-12 left-0 right-0 flex justify-center">
                <button
                  onClick={handleGetHint}
                  disabled={isHintLoading || !!hint}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-900/80 hover:bg-indigo-800 text-cyan-300 rounded-full text-sm border border-cyan-500/30 transition-all"
                >
                  {isHintLoading ? <Sparkles className="w-4 h-4 animate-spin" /> : <HelpCircle className="w-4 h-4" />}
                  {isHintLoading ? "Usturlob hisoblamoqda..." : "Usturlobdan so'rash"}
                </button>
             </div>
          </div>

          {/* Side Panel: Status & Lore */}
          <aside className="w-full md:w-64 flex flex-col gap-4">
            <div className="bg-slate-900/60 p-4 rounded border border-white/5">
              <h3 className="text-amber-500 font-bold mb-2 uppercase text-xs tracking-widest">Sektor Kundaligi</h3>
              <p className="text-sm text-slate-300 italic">
                {gameState.lore || "Sektor tahlil qilinmoqda..."}
              </p>
            </div>
            
            {hint && (
              <div className="bg-cyan-950/40 p-4 rounded border border-cyan-500/30 animate-fade-in">
                <h3 className="text-cyan-400 font-bold mb-2 uppercase text-xs tracking-widest flex items-center gap-2">
                   <Sparkles className="w-3 h-3" /> Usturlob Maslahati
                </h3>
                <p className="text-sm text-cyan-100">
                  "{hint}"
                </p>
              </div>
            )}
          </aside>
        </main>
      </div>

      {/* Modals */}
      {/* Intro & Loading Modal - Shows when status is intro OR when just finished warping */}
      {gameState.status === 'intro' && !isWarping && (
        <StoryModal 
          level={gameState.level} 
          lore={gameState.lore} 
          isLoading={isLoading}
          onStart={() => setGameState(prev => ({ ...prev, status: 'playing' }))} 
        />
      )}

      {/* Victory Modal - Only shows when status is 'won' and not warping */}
      {gameState.status === 'won' && !isWarping && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md">
           <div className="text-center p-8 border-2 border-cyan-500 rounded-xl bg-slate-900 shadow-[0_0_100px_rgba(34,211,238,0.4)] max-w-md mx-4">
             <div className="flex justify-center mb-4">
               <div className="p-4 bg-cyan-900/30 rounded-full border border-cyan-400/50">
                  <Rocket className="w-12 h-12 text-cyan-300" />
               </div>
             </div>
             <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-blue-500 mb-4 fancy-font">
               YO'L OCHILDI
             </h2>
             <p className="text-slate-300 mb-8 italic">
               "Energiya oqimi tiklandi. Karvon keyingi manzilga tayyor."
             </p>
             <button 
               onClick={handleNextLevel}
               className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded shadow-lg transition-transform hover:scale-105 flex items-center gap-2 mx-auto"
             >
               <Rocket className="w-5 h-5" />
               Koinot qa'riga!
             </button>
           </div>
        </div>
      )}
    </div>
  );
};

export default App;