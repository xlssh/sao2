import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Hammer, Sparkles, RefreshCw, Zap, ShieldAlert, Award } from 'lucide-react';

const PART_NAMES = {
  1: 'Weapon',
  2: 'Necklace',
  3: 'Ring',
  4: 'Helmet',
  5: 'Breastplate',
  6: 'Legguards'
};

const SUCCESS_RATES = {
  1: 1.00, // Star 1: 100%
  2: 0.90, // Star 2: 90%
  3: 0.80, // Star 3: 80%
  4: 0.70, // Star 4: 70%
  5: 0.60, // Star 5: 60%
  6: 0.50, // Star 6: 50%
  7: 0.40, // Star 7: 40%
  8: 0.30, // Star 8: 30%
  9: 0.20, // Star 9: 20%
  10: 0.10 // Star 10: 10%
};

export default function GearRefinement() {
  const { gearStars, gearLevels, gearMasters, items, loading, error } = useGameData();

  const [selectedPart, setSelectedPart] = useState(1); // 1 = Weapon
  const [currentStar, setCurrentStar] = useState(0); // 0 to 9
  const [cumulativeCrystals, setCumulativeCrystals] = useState(0);
  const [refineHistory, setRefineHistory] = useState([]);
  const [refineStats, setRefineStats] = useState({
    attempts: 0,
    successes: 0,
    failures: 0
  });

  const nextStarDetails = useMemo(() => {
    if (!gearStars) return null;
    const targetStar = currentStar + 1;
    // Find matching part and target star in cfg_gear_star
    return gearStars.find(gs => gs.part === selectedPart && gs.star === targetStar);
  }, [gearStars, selectedPart, currentStar]);

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  // Expected-cost plan: geometric expectation 1/p per star + level curve totals.
  const evPlan = useMemo(() => {
    if (!gearStars) return [];
    return Array.from({ length: 10 }, (_, i) => i + 1).map((star) => {
      const row = gearStars.find((gs) => gs.part === selectedPart && gs.star === star);
      const p = SUCCESS_RATES[star] || 0.5;
      const cost = row?.itemAmounts?.[0] || 0;
      return { star, p, cost, expected: cost / p, item: row?.items?.[0] };
    });
  }, [gearStars, selectedPart]);

  const levelCurve = useMemo(() => (gearLevels || [])
    .filter((g) => g.part === selectedPart)
    .sort((a, b) => a.level - b.level), [gearLevels, selectedPart]);

  const handleRefine = () => {
    if (!nextStarDetails || currentStar >= 10) return;

    const targetStar = currentStar + 1;
    const rate = SUCCESS_RATES[targetStar] || 0.50;
    const roll = Math.random();
    const success = roll <= rate;

    // Crystals cost
    const crystalCost = nextStarDetails.itemAmounts[0] || 5;
    const itemId = nextStarDetails.items[0] || 2023;

    // Upgrade Stats
    const statsUpdate = { ...refineStats };
    statsUpdate.attempts += 1;

    let logMessage = '';

    if (success) {
      statsUpdate.successes += 1;
      setCurrentStar(targetStar);
      logMessage = `SUCCESS: Star ${currentStar} -> Star ${targetStar}! (Cost: ${crystalCost} crystals)`;
    } else {
      statsUpdate.failures += 1;
      logMessage = `FAILED: Star ${currentStar} -> Star ${targetStar}. Maintain Star ${currentStar} (Cost: ${crystalCost} crystals)`;
    }

    setCumulativeCrystals(prev => prev + crystalCost);
    setRefineStats(statsUpdate);
    setRefineHistory(prev => [
      { success, message: logMessage, partName: PART_NAMES[selectedPart] },
      ...prev
    ].slice(0, 10));
  };

  const handleResetSim = () => {
    setCurrentStar(0);
    setCumulativeCrystals(0);
    setRefineHistory([]);
    setRefineStats({
      attempts: 0,
      successes: 0,
      failures: 0
    });
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ INITIALIZING COALITION SMITHY FURNACES...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse Refinement Tables: {error}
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
              <Hammer className="h-5 w-5" /> GEAR STAR REFINEMENT SIMULATOR
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select an armament part slot, simulate successive refinement star upgrades, and evaluate crystal expenditures.
            </p>
          </div>

          <button 
            onClick={handleResetSim}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sao-blue/10 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded hover:bg-sao-blue/30 transition-all font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5" /> RE-HEAT SMITHY
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls and Refinement Gate (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-6 bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg relative">
          
          {/* Slot Selection */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 block">SELECT EQUIP SLOT</span>
            <div className="flex flex-wrap gap-2">
              {Object.keys(PART_NAMES).map(key => {
                const partId = parseInt(key);
                return (
                  <button
                    key={partId}
                    onClick={() => {
                      setSelectedPart(partId);
                      handleResetSim();
                    }}
                    className={`px-3 py-1.5 border text-xs font-bold rounded transition-all ${
                      selectedPart === partId
                        ? 'border-sao-blue bg-sao-blue/10 text-sao-blue shadow-sao-glow'
                        : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {PART_NAMES[partId]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Core Star upgrade panel */}
          <div className="bg-[#060914] border border-[#1f2e46]/60 rounded-lg p-5 flex flex-col items-center text-center space-y-4 relative overflow-hidden">
            <span className="text-[9px] font-black text-sao-blue tracking-widest uppercase font-mono">REFINEMENT GAUGE TIER</span>
            
            {/* Visual Star nodes */}
            <div className="flex gap-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <Star 
                  key={i} 
                  className={`h-6 w-6 ${i < currentStar ? 'fill-sao-gold text-sao-gold animate-pulse' : 'text-slate-700'}`}
                />
              ))}
            </div>

            <div className="text-xs font-mono pt-2">
              <span className="text-slate-500 block">CURRENT RANK</span>
              <span className="text-lg font-black text-slate-200 uppercase">{PART_NAMES[selectedPart]} ({currentStar}★)</span>
            </div>

            {/* Refinement Controls */}
            {currentStar < 10 && nextStarDetails ? (
              <div className="pt-4 border-t border-[#1f2e46]/30 w-full flex flex-col items-center space-y-3">
                <div className="grid grid-cols-2 gap-4 text-xs font-mono text-slate-400 bg-[#0c1322]/60 p-3 rounded border border-[#1f2e46] w-full max-w-xs">
                  <div>Required Ore: <span className="text-slate-200 font-bold">{nextStarDetails.itemAmounts[0]} pcs</span></div>
                  <div>Base Success: <span className="text-sao-green font-bold">{(SUCCESS_RATES[currentStar + 1] * 100)}%</span></div>
                </div>

                <button
                  onClick={handleRefine}
                  className="px-8 py-2.5 bg-sao-blue hover:bg-cyan-400 text-[#0c1322] font-black text-xs uppercase tracking-widest rounded-lg transition-all shadow-sao-glow"
                >
                  UPGRADE STAR ★
                </button>
              </div>
            ) : (
              <div className="pt-4 border-t border-[#1f2e46]/30 w-full text-xs font-mono text-sao-gold font-bold flex justify-center items-center gap-2">
                <Award className="h-5 w-5 animate-pulse" /> MAXIMUM ARMAMENT REFINEMENT TIER ACHIEVED (10★)
              </div>
            )}
          </div>
        </div>

        {/* Diagnostic Logs & Stats (Right 5-columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-sao-slate/70 border border-sao-blue/40 p-5 rounded-lg shadow-sao-glow space-y-5 relative hologram-grid">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
              📊 COALITION REFINEMENT STATS
            </span>

            {/* Stats Counter */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono bg-[#060914] p-3 rounded border border-[#1f2e46]">
              <div className="border-r border-[#1f2e46]/40">
                <span className="text-slate-500 text-[8px] uppercase block">Attempts</span>
                <span className="font-bold text-slate-200">{refineStats.attempts}</span>
              </div>
              <div className="border-r border-[#1f2e46]/40">
                <span className="text-slate-500 text-[8px] uppercase block">Success</span>
                <span className="font-bold text-sao-green">{refineStats.successes}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[8px] uppercase block">Failure</span>
                <span className="font-bold text-sao-red">{refineStats.failures}</span>
              </div>
            </div>

            {/* Total Crystals Spent */}
            <div className="flex justify-between items-center bg-[#060914] p-3 rounded border border-[#1f2e46] text-xs font-mono">
              <span className="text-slate-500 uppercase text-[9px]">Refinement Crystals Expended</span>
              <span className="text-sao-blue font-black text-sm">{cumulativeCrystals} crystals</span>
            </div>

            {/* Expected-cost plan (geometric expectation, community rates) */}
            <div className="bg-[#060914] p-3 rounded border border-[#1f2e46] text-xs font-mono">
              <span className="text-slate-500 uppercase text-[9px] block mb-1">Expected cost to next stars* ({PART_NAMES[selectedPart]})</span>
              {evPlan.filter((r) => r.star > currentStar).slice(0, 4).map((r) => (
                <div key={r.star} className="flex justify-between py-0.5 border-b border-[#1f2e46]/30">
                  <span className="text-slate-400">★{r.star} @ {Math.round(r.p * 100)}%</span>
                  <span className="text-sao-green">≈{Math.ceil(r.expected)} {itemName(r.item)}</span>
                </div>
              ))}
              <p className="text-slate-600 text-[9px] mt-1">*Rates are community estimates, not datamined. E[cost] = cost ÷ p.</p>
            </div>

            {/* Level curve + mastery */}
            <div className="bg-[#060914] p-3 rounded border border-[#1f2e46] text-xs font-mono max-h-40 overflow-y-auto">
              <span className="text-slate-500 uppercase text-[9px] block mb-1">Level curve ({levelCurve.length} rows)</span>
              {levelCurve.slice(0, 12).map((g) => (
                <div key={g.recordId} className="flex justify-between py-0.5 border-b border-[#1f2e46]/30 text-slate-400">
                  <span>Lv {g.level}</span><span>{g.itemAmount} crystal</span>
                </div>
              ))}
              {(gearMasters || []).length > 0 && (
                <div className="mt-2 text-slate-500">Mastery: {(gearMasters || []).slice(0, 4).map((m) => `T${m.type} Lv${m.level}`).join(' · ')}</div>
              )}
            </div>

            {/* Refinement History Log */}
            <div className="space-y-2">
              <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">REFINEMENT TRANSMISSION LOGS</span>
              
              {refineHistory.length === 0 ? (
                <div className="bg-[#060914]/40 border border-dashed border-[#1f2e46] rounded p-4 text-center text-[10px] text-slate-500 font-mono">
                  Commence Star refinement attempts to initialize diagnostic logs.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                  {refineHistory.map((history, idx) => (
                    <div 
                      key={idx}
                      className={`p-2 bg-[#060914] border rounded flex justify-between items-center text-[9.5px] font-mono ${
                        history.success ? 'border-sao-green/30 bg-sao-green/5' : 'border-sao-red/30 bg-sao-red/5'
                      }`}
                    >
                      <span className={history.success ? 'text-sao-green' : 'text-sao-red font-semibold'}>{history.message}</span>
                      <span className="text-slate-500 uppercase text-[8px]">{history.partName}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

function Star({ className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499c.195-.39.743-.39.938 0l2.316 4.635 5.116.762c.429.064.601.59.292.894l-3.7 3.606 1.053 5.097c.09.434-.367.763-.75.549L12 16.924l-4.57 2.417c-.382.214-.839-.115-.75-.549l1.053-5.097-3.7-3.606c-.309-.304-.137-.83-.292-.894l5.116-.762 2.316-4.635z" />
    </svg>
  );
}
