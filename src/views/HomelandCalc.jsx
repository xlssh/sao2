import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Compass, RefreshCw, Zap, Home, Award } from 'lucide-react';

const BUILDING_NAMES = {
  1: 'House (Wedding Venue)',
  2: 'Pond (Fishing Node)',
  3: 'Garden (Floriculture)',
  4: 'Mine (Mineral Digging)',
  5: 'Farm (Pet Incubation)',
  6: 'Waterfall (Training Site)'
};

export default function HomelandCalc() {
  const { homelandBuildings, homelandLevels, homelandPreviews, stewards, stewardLevels, items, loading, error } = useGameData();
  const [showExtra, setShowExtra] = useState(false);

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  const [selectedType, setSelectedPart] = useState(1); // Default: House
  const [currentLvl, setCurrentLvl] = useState(1);
  const [targetLvl, setTargetLvl] = useState(10);

  const handleReset = () => {
    setCurrentLvl(1);
    setTargetLvl(10);
  };

  // Calculations for cumulative resources and description milestones
  const calculationSummary = useMemo(() => {
    if (!homelandLevels) return { totalMaterials: {}, milestones: [] };

    const totalMaterials = {};
    const milestones = [];

    // Filter levels within the upgrading range: from (currentLvl + 1) up to targetLvl
    const activeLevels = homelandLevels.filter(hl => 
      hl.type === selectedType && 
      hl.level > currentLvl && 
      hl.level <= targetLvl
    );

    activeLevels.forEach(hl => {
      // costItems & costItemAmounts arrays
      const items = hl.costItems || [];
      const amounts = hl.costItemAmounts || [];

      for (let i = 0; i < items.length; i++) {
        const itemId = items[i];
        const qty = amounts[i] || 0;
        if (itemId > 0 && qty > 0) {
          totalMaterials[itemId] = (totalMaterials[itemId] || 0) + qty;
        }
      }

      // Collect descriptors
      if (hl.desc) {
        milestones.push({
          level: hl.level,
          desc: hl.desc
        });
      }
    });

    return {
      totalMaterials,
      milestones
    };
  }, [homelandLevels, selectedType, currentLvl, targetLvl]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ ALIGNING HOMELAND ARCHITECTURES...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse Homeland configs: {error}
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
              <Home className="h-5 w-5" /> HOMELAND PASSIVE YIELD & UPGRADES CALCULATOR
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Select a housing construction node, define upgrade target spans, and calculate cumulative material costs alongside functional unlocks.
            </p>
          </div>

          <button 
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sao-blue/10 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded hover:bg-sao-blue/30 transition-all font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Reset Levels
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upgrade selector parameters (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-6 bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg">
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest pl-1 block">SELECT HOMELAND CONSTRUCTION NODE</span>
            <div className="grid grid-cols-2 gap-2">
              {Object.keys(BUILDING_NAMES).map(key => {
                const bId = parseInt(key);
                return (
                  <button
                    key={bId}
                    onClick={() => {
                      setSelectedPart(bId);
                      handleReset();
                    }}
                    className={`px-3 py-3 border text-xs font-bold rounded text-left transition-all ${
                      selectedType === bId
                        ? 'border-sao-blue bg-sao-blue/10 text-sao-blue shadow-sao-glow'
                        : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {BUILDING_NAMES[bId]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Upgrade Span selector */}
          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#1f2e46]/30">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-1">Starting Level</label>
              <input 
                type="number"
                min="1"
                max="9"
                value={currentLvl}
                onChange={(e) => {
                  const val = Math.min(9, Math.max(1, parseInt(e.target.value) || 1));
                  setCurrentLvl(val);
                  if (targetLvl <= val) setTargetLvl(val + 1);
                }}
                className="bg-[#060914] border border-[#1f2e46] text-slate-200 rounded px-3 py-1.5 font-bold font-mono focus:outline-none focus:border-sao-blue"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5 pl-1">Target Level</label>
              <input 
                type="number"
                min={currentLvl + 1}
                max="10"
                value={targetLvl}
                onChange={(e) => {
                  const val = Math.min(10, Math.max(currentLvl + 1, parseInt(e.target.value) || (currentLvl + 1)));
                  setTargetLvl(val);
                }}
                className="bg-[#060914] border border-[#1f2e46] text-slate-200 rounded px-3 py-1.5 font-bold font-mono focus:outline-none focus:border-sao-blue"
              />
            </div>
          </div>
        </div>

        {/* Calculation details (Right 5-columns) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-sao-slate/70 border border-sao-blue/40 p-5 rounded-lg shadow-sao-glow space-y-5 relative hologram-grid">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
              📊 CONSTRUCTION EXPENDITURE REPORT
            </span>

            {/* Total Wood and Ores Spent */}
            <div className="space-y-2 font-mono text-xs">
              <span className="text-sao-blue font-bold text-[10px] uppercase block">Cumulative Materials Spent</span>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-3 bg-[#060914] rounded border border-[#1f2e46]">
                  <span className="text-slate-500 text-[9px] uppercase block">Refinement Wood</span>
                  <span className="font-bold text-slate-200 text-sm block mt-1">
                    {(calculationSummary.totalMaterials[2530] || calculationSummary.totalMaterials[2531] || 0).toLocaleString()} pcs
                  </span>
                </div>
                <div className="p-3 bg-[#060914] rounded border border-[#1f2e46]">
                  <span className="text-slate-500 text-[9px] uppercase block">Refinement Ores</span>
                  <span className="font-bold text-slate-200 text-sm block mt-1">
                    {(calculationSummary.totalMaterials[2536] || 0).toLocaleString()} pcs
                  </span>
                </div>
              </div>
            </div>

            {/* Unlocked Milestones */}
            <div className="space-y-2">
              <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">UNLOCKED MILESTONES & CAPABILITIES</span>
              
              {calculationSummary.milestones.length === 0 ? (
                <div className="bg-[#060914]/40 border border-dashed border-[#1f2e46] rounded p-4 text-center text-[10px] text-slate-500 font-mono">
                  No new unlocks scheduled in this upgrade range.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                  {calculationSummary.milestones.map((milestone, idx) => (
                    <div 
                      key={idx}
                      className="p-2.5 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between items-center text-[10.5px] font-mono"
                    >
                      <span className="text-sao-orange font-bold">Lv.{milestone.level} Unlock</span>
                      <span className="text-slate-300 font-semibold">{milestone.desc}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-sao-blue/5 border border-sao-blue/30 p-3 rounded text-slate-500 leading-relaxed text-[10px] font-mono">
              <div className="flex gap-2 items-start">
                <Zap className="h-3.5 w-3.5 text-sao-blue flex-shrink-0 mt-0.5" />
                <p>
                  Upgrading building tiers increases your homeland offline passive productivity and unblocks rare pet eggs incubation rates!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#0c1322] border border-[#1f2e46] p-4 rounded-lg">
        <button onClick={() => setShowExtra((s) => !s)} className="w-full flex items-center justify-between text-xs font-bold text-slate-200 uppercase">
          <span>🏡 Drop previews ({homelandPreviews?.length || 0}) · Stewards ({stewards?.length || 0})</span>
          <span className="text-sao-blue font-mono text-[10px]">{showExtra ? 'COLLAPSE' : 'EXPAND'}</span>
        </button>
        {showExtra && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3 text-xs font-mono">
            <div className="max-h-56 overflow-y-auto">
              {(homelandPreviews || []).filter((p) => p.type === selectedType).map((p, i) => (
                <div key={i} className="flex justify-between border-b border-[#1f2e46]/40 py-1 text-slate-400">
                  <span>{itemName(p.cfgItemId)}</span><span className="text-slate-500">Lv {p.level}</span>
                </div>
              ))}
            </div>
            <div className="max-h-56 overflow-y-auto">
              {(stewards || []).map((s) => (
                <div key={s.cfgStewardId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">
                  Steward #{s.cfgStewardId} Q{s.quality} · {itemName(s.itemId1)}×{s.itemAmount1}
                  <span className="text-slate-600"> · {(stewardLevels || []).filter((l) => l.quality === s.quality).length} levels</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
