import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Award, Zap, Compass, RefreshCw } from 'lucide-react';

export default function GuildTech() {
  const { guildTechs, loading, error } = useGameData();

  // Levels for each tech type (attrType is key)
  const [techLevels, setTechLevels] = useState({
    1: 0, // HP
    2: 0, // ATK
    3: 0, // DEF
    4: 0, // INT
    5: 0, // RES
    6: 0, // Crit
    7: 0, // Crit DMG
    8: 0, // Penetration
    9: 0  // Block
  });

  const handleLevelChange = (attrType, value) => {
    const parsed = Math.min(100, Math.max(0, parseInt(value) || 0));
    setTechLevels(prev => ({
      ...prev,
      [attrType]: parsed
    }));
  };

  const handleReset = () => {
    setTechLevels({
      1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0
    });
  };

  // Calculations: Total Stat and Total Contribution cost
  const calculationSummary = useMemo(() => {
    if (!guildTechs) return { totalContribution: 0, activeStats: [] };

    let totalContribution = 0;
    const activeStats = [];

    guildTechs.forEach(tech => {
      const lvl = techLevels[tech.attrType] || 0;
      if (lvl > 0) {
        // Stats addition formula: Level * baseAttrValue
        const statYield = lvl * tech.baseAttrValue;
        
        // Cumulative contribution cost formula: sum(i * baseCostValue) for i from 1 to lvl
        // Which is: baseCostValue * (lvl * (lvl + 1)) / 2
        const costValue = tech.baseCostValue * (lvl * (lvl + 1)) / 2;

        totalContribution += costValue;
        activeStats.push({
          ...tech,
          level: lvl,
          statYield,
          costValue
        });
      }
    });

    return {
      totalContribution,
      activeStats
    };
  }, [guildTechs, techLevels]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ ALIGNING COALITION TECH SYSTEMS...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse Guild Technologies: {error}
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
              <Award className="h-5 w-5" /> GUILD COALITION ACADEMY PLANNER
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Formulate technology investments, estimate cumulative contribution costs, and preview party status increases.
            </p>
          </div>

          <button 
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-sao-blue/10 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded hover:bg-sao-blue/30 transition-all font-mono"
          >
            <RefreshCw className="h-3.5 w-3.5" /> RESET ACADEMY
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Technology trees (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">GUILD COALITION TECHNOLOGY RESEARCH</span>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
            {guildTechs && guildTechs.map(tech => {
              const lvl = techLevels[tech.attrType] || 0;
              return (
                <div 
                  key={tech.attrType}
                  className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex flex-col justify-between gap-4 h-[155px]"
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] text-sao-blue font-bold font-mono uppercase">Attribute Category #{tech.attrType}</span>
                      <span className="text-[9px] text-slate-500 font-mono">Max: Lv.100</span>
                    </div>

                    <h4 className="text-xs font-black text-slate-200 uppercase mt-1">{tech.name}</h4>
                    <p className="text-[10px] text-slate-500 font-mono leading-snug">{tech.desc}</p>
                  </div>

                  {/* Level setter and value increment previews */}
                  <div className="flex justify-between items-center border-t border-[#1f2e46]/40 pt-2 text-[10px] font-mono">
                    <div className="flex items-center gap-2">
                      <span className="text-slate-400 font-bold uppercase text-[9px]">Lvl Set:</span>
                      <input 
                        type="number"
                        min="0"
                        max="100"
                        value={lvl || ''}
                        placeholder="0"
                        onChange={(e) => handleLevelChange(tech.attrType, e.target.value)}
                        className="w-16 bg-[#060914] border border-[#1f2e46] text-slate-100 rounded px-2 py-0.5 font-bold text-center focus:outline-none"
                      />
                    </div>

                    <div className="text-right text-[9.5px]">
                      <span className="text-slate-500 block">Unit Grow</span>
                      <span className="text-sao-green font-bold">+{tech.baseAttrValue} / lvl</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Calculation Summary dashboard (Right 5-columns) */}
        <div className="lg:col-span-5">
          <div className="bg-sao-slate/70 border border-sao-blue/40 p-5 rounded-lg shadow-sao-glow space-y-6 relative hologram-grid">
            <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
              📊 CUMULATIVE ACADEMY REPORT
            </span>

            {/* Total contribution index */}
            <div className="bg-[#060914]/60 p-4 border border-[#1f2e46] rounded text-center">
              <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wider block">Estimated Contribution Cost</span>
              <h3 className="text-3xl font-black text-sao-blue mt-2 animate-pulse font-mono">
                {calculationSummary.totalContribution.toLocaleString()}
              </h3>
              <span className="text-[9px] text-slate-500 font-mono uppercase block mt-1">Guild Points</span>
            </div>

            {/* Stats bonuses overview list */}
            <div className="space-y-2.5">
              <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">UNLOCKED STATUS GAINS</span>

              {calculationSummary.activeStats.length === 0 ? (
                <div className="bg-[#060914]/40 border border-dashed border-[#1f2e46] rounded p-6 text-center text-xs text-slate-500 font-mono">
                  Input target technology tiers on the left to project combat bonus yields.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                  {calculationSummary.activeStats.map(stat => (
                    <div 
                      key={stat.attrType}
                      className="p-2.5 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between items-center text-xs font-mono"
                    >
                      <div>
                        <span className="text-slate-300 font-bold block">{stat.name} (Lv.{stat.level})</span>
                        <span className="text-[9px] text-slate-500">Cumulative Cost: {stat.costValue.toLocaleString()} pts</span>
                      </div>
                      <span className="text-sao-green font-black">
                        +{stat.statYield} {stat.attrType === 6 || stat.attrType === 7 || stat.attrType === 8 || stat.attrType === 9 ? '%' : 'pts'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-sao-blue/5 border border-sao-blue/30 p-3.5 rounded text-slate-500 leading-relaxed text-[11px] font-mono">
              <div className="flex gap-2 items-start">
                <Zap className="h-4 w-4 text-sao-blue flex-shrink-0 mt-0.5 animate-bounce" />
                <p>
                  These technology upgrades apply universally to every deployed hero in your squad!
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
