import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Compass, RefreshCw, Sparkles, AlertTriangle, Dice6, ShoppingBag } from 'lucide-react';

export default function MonopolySim() {
  const { monopolies, loading, error } = useGameData();

  // Selected Monopoly Activity template filter (e.g. Summer Crystal vs Chocolate Monopoly)
  const [selectedTemplateId, setSelectedTemplateId] = useState(310002);

  // Simulation State
  const [playerPosition, setPlayerPosition] = useState(0); // 0 to 9 (10-tile board)
  const [diceHistory, setDiceHistory] = useState([]);
  const [multiplier, setMultiplier] = useState(1);
  const [simLoot, setSimLoot] = useState({
    crystals: 0,
    chests: 0,
    emblems: 0
  });

  const activeBoardTiles = useMemo(() => {
    if (!monopolies) return [];
    // Filter by selected template (e.g. 310002) and list tiles
    return monopolies.filter(m => m.cfgActivityTemplateId === selectedTemplateId);
  }, [monopolies, selectedTemplateId]);

  const handleRollDice = () => {
    if (activeBoardTiles.length === 0) return;

    // Roll 1 to 6
    const roll = Math.floor(Math.random() * 6) + 1;
    
    // Calculate new position (10-tile loop: index 0 to 9)
    const nextPos = (playerPosition + roll) % 10;
    
    // Grab the tile landed on
    const tile = activeBoardTiles[nextPos] || activeBoardTiles[0];
    
    // Process Loot based on landed tile
    const currentMult = multiplier;
    let nextMult = 1; // Default multiplier resets unless we land on a multiplier tile

    const lootUpdate = { ...simLoot };

    // eventType 1: Multiplier/UP tile
    if (tile.eventType === 1) {
      nextMult = tile.eventValue || 2;
    }
    // eventType 2: Item reward (crystals)
    else if (tile.eventType === 2) {
      lootUpdate.crystals += (tile.amount || 5) * currentMult;
    }
    // eventType 3: Battle UR Emblem
    else if (tile.eventType === 3) {
      lootUpdate.emblems += (tile.amount || 1) * currentMult;
    }
    // eventType 4: Chest items
    else if (tile.eventType === 4) {
      lootUpdate.chests += (tile.amount || 1) * currentMult;
    }

    // Pass Terminal check: if playerPosition + roll >= 10, they completed a full lap!
    // Terminal awards 200 Summer Crystals
    if (playerPosition + roll >= 10) {
      lootUpdate.crystals += 200; // Lap/Terminal reward
    }

    // Update States
    setPlayerPosition(nextPos);
    setMultiplier(nextMult);
    setSimLoot(lootUpdate);
    setDiceHistory(prev => [{ roll, tileName: tile.name, mult: currentMult }, ...prev].slice(0, 10));
  };

  const handleResetSim = () => {
    setPlayerPosition(0);
    setMultiplier(1);
    setDiceHistory([]);
    setSimLoot({
      crystals: 0,
      chests: 0,
      emblems: 0
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ SYNCHRONIZING MONOPOLY ALGORITHMS...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse Monopoly board: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* HUD Header */}
      <div className="bg-sao-slate/60 border border-sao-blue/30 p-5 rounded-lg shadow-sao-glow hologram-grid">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-sao-blue flex items-center gap-2">
              <Compass className="h-5 w-5" /> MONOPOLY EVENT BOARD SIMULATOR
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Analyze reward distributions, simulate dice rolls, and estimate average event item returns.
            </p>
          </div>

          <div className="flex gap-2">
            <select
              value={selectedTemplateId}
              onChange={(e) => {
                setSelectedTemplateId(parseInt(e.target.value));
                handleResetSim();
              }}
              className="bg-sao-dark border border-sao-blue/50 text-slate-200 text-xs rounded px-3 py-1.5 focus:outline-none"
            >
              <option value="310002">Aincrad Summer Monopoly</option>
              <option value="320002">Valentines Chocolate Monopoly</option>
            </select>

            <button 
              onClick={handleResetSim}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-sao-blue/10 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded hover:bg-sao-blue/30 transition-all font-mono"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Reset Board
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 2D Board Path render (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">ACTIVE EVENT BOARD TILES</span>
          
          <div className="grid grid-cols-5 gap-2.5">
            {activeBoardTiles.map((tile, idx) => {
              const isPlayerHere = playerPosition === idx;
              const isUp = tile.eventType === 1;
              return (
                <div 
                  key={tile.recordId}
                  className={`p-3 border rounded text-center aspect-square flex flex-col justify-between items-center transition-all relative ${
                    isPlayerHere 
                      ? 'border-sao-blue bg-sao-blue/10 shadow-sao-glow scale-[1.04]' 
                      : isUp 
                        ? 'border-sao-orange/30 bg-sao-orange/5' 
                        : 'border-[#1f2e46]/60 bg-[#0c1322]/40'
                  }`}
                >
                  {isPlayerHere && (
                    <span className="absolute -top-2 left-1/2 -translate-x-1/2 bg-sao-blue text-[#060914] text-[8px] font-black px-1.5 rounded-full animate-bounce">
                      YOU
                    </span>
                  )}
                  
                  <span className="text-[9px] font-mono text-slate-500 font-bold">Tile {idx}</span>
                  <span className="text-[10px] font-bold text-slate-200 line-clamp-2 truncate w-full px-0.5">{tile.name}</span>
                  <span className={`text-[8.5px] font-mono ${isUp ? 'text-sao-orange font-bold animate-pulse' : 'text-slate-400'}`}>
                    {tile.desc}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Roll Control */}
          <div className="pt-4 flex justify-center">
            <button 
              onClick={handleRollDice}
              className="px-8 py-3 bg-sao-orange hover:bg-orange-600 text-[#0c1322] font-black text-sm uppercase tracking-widest rounded-lg transition-all shadow-sao-glow-orange flex items-center gap-2"
            >
              <Dice6 className="h-5 w-5" /> Roll Dice (Roll 1-6)
            </button>
          </div>
        </div>

        {/* Live Loot Summary (Right 5-columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-sao-slate/70 border border-sao-blue/40 p-5 rounded-lg shadow-sao-glow space-y-5 relative hologram-grid">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
              🎒 GAINED EVENT LOOT
            </span>

            {/* Simulated Inventory dashboard */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono">
              <div className="p-3 bg-[#060914] rounded border border-[#1f2e46]">
                <span className="text-slate-500 text-[9px] uppercase block">Crystals</span>
                <span className="font-bold text-sao-green text-sm block mt-1">{simLoot.crystals}</span>
              </div>
              <div className="p-3 bg-[#060914] rounded border border-[#1f2e46]">
                <span className="text-slate-500 text-[9px] uppercase block">UR Emblems</span>
                <span className="font-bold text-sao-blue text-sm block mt-1">{simLoot.emblems}</span>
              </div>
              <div className="p-3 bg-[#060914] rounded border border-[#1f2e46]">
                <span className="text-slate-500 text-[9px] uppercase block">Chests</span>
                <span className="font-bold text-sao-purple text-sm block mt-1">{simLoot.chests}</span>
              </div>
            </div>

            {/* Multiplier Indicator */}
            <div className="flex justify-between items-center bg-[#060914]/60 p-3 rounded border border-[#1f2e46] text-xs font-mono">
              <span className="text-slate-400 font-bold uppercase text-[9px]">Landed Multiplier</span>
              <span className={`font-black ${multiplier > 1 ? 'text-sao-orange animate-pulse text-sm' : 'text-slate-400'}`}>
                {multiplier}x Next Reward
              </span>
            </div>

            {/* Rolling History Ledger */}
            <div className="space-y-2">
              <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">ROLL HISTORY LOG (LATEST 10)</span>
              
              {diceHistory.length === 0 ? (
                <div className="bg-[#060914]/40 border border-dashed border-[#1f2e46] rounded p-4 text-center text-[10px] text-slate-500 font-mono">
                  Roll the dice to initialize simulation tracking logs.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                  {diceHistory.map((history, idx) => (
                    <div 
                      key={idx}
                      className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between items-center text-[10px] font-mono"
                    >
                      <span className="text-slate-400">Rolled a <span className="text-sao-orange font-bold">{history.roll}</span></span>
                      <span className="text-slate-400">Landed: {history.tileName} (Mult: {history.mult}x)</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-sao-blue/5 border border-sao-blue/30 p-3 rounded text-slate-500 leading-relaxed text-[10px] font-mono">
              <div className="flex gap-2 items-start">
                <AlertTriangle className="h-3.5 w-3.5 text-sao-blue flex-shrink-0 mt-0.5" />
                <p>
                  Crossing or landing on Tile 9 triggers the Terminal bonus, granting an additional +200 Crystals!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
