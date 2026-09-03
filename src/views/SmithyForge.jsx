import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Hammer, Shield, Swords, Sparkles, AlertTriangle, Eye } from 'lucide-react';

const QUALITY_COLORS = {
  1: 'text-slate-400 border-slate-500/30',
  2: 'text-sao-green border-sao-green/30',
  3: 'text-sao-blue border-sao-blue/30',
  4: 'text-sao-purple border-sao-purple/30',
  5: 'text-sao-orange border-sao-orange/30',
  6: 'text-sao-red border-sao-red/30'
};

const PART_NAMES = {
  1: { name: 'Weapon', icon: Swords },
  2: { name: 'Necklace', icon: Sparkles },
  3: { name: 'Ring', icon: Sparkles },
  4: { name: 'Helmet', icon: Shield },
  5: { name: 'Breastplate', icon: Shield },
  6: { name: 'Legguards', icon: Shield }
};

import { useSearchParams } from 'react-router-dom';
import CostPlanner from './CostPlanner';

export default function SmithyForge() {
  const { equipments, equipmentSuits, loading, error } = useGameData();
  const [params] = useSearchParams();

  const [activeTab, setActiveTab] = useState(params.get('q') ? 'equipment' : 'suits'); // 'suits' | 'equipment'
  const [selectedSuit, setSelectedSuit] = useState(null);
  const [selectedPart, setSelectedPart] = useState(parseInt(params.get('part') || '1', 10) || 1); // Default filter: Weapon
  const [selectedEquip, setSelectedEquip] = useState(null);

  // Filter equipments by part slot (+ optional ?q= deep link from global search)
  const deepQ = (params.get('q') || '').toLowerCase();
  const filteredEquipments = useMemo(() => {
    if (!equipments) return [];
    return equipments.filter(eq => {
      // Hide test/dummy gear
      if (!eq.name || eq.name.includes('test')) return false;
      if (eq.part !== selectedPart) return false;
      if (deepQ && !eq.name.toLowerCase().includes(deepQ)) return false;
      return true;
    }).sort((a, b) => b.quality - a.quality || a.cfgEquipmentId - b.cfgEquipmentId);
  }, [equipments, selectedPart, deepQ]);

  // Set default selected suit/equip on load
  React.useEffect(() => {
    if (equipmentSuits && equipmentSuits.length > 0 && !selectedSuit) {
      setSelectedSuit(equipmentSuits[0]);
    }
    if (filteredEquipments.length > 0 && !selectedEquip) {
      setSelectedEquip(filteredEquipments[0]);
    }
  }, [equipmentSuits, filteredEquipments, selectedSuit, selectedEquip]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ COALITION SMITHY PROTOCOLS COMMENCING...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to pull Smithy records: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Sub-Tab Navigation */}
      <div className="flex border-b border-sao-border">
        <button
          onClick={() => setActiveTab('suits')}
          className={`px-6 py-2 text-xs uppercase tracking-wider font-bold border-t border-x transition-all duration-300 ${
            activeTab === 'suits'
              ? 'bg-sao-slate border-sao-blue text-sao-blue shadow-sao-glow'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-sao-slate/20'
          } sao-clip-tab`}
          style={{ marginBottom: '-1px' }}
        >
          ⚔️ Legendary Gear Sets
        </button>
        <button
          onClick={() => {
            setActiveTab('equipment');
            // Reset state
            setSelectedPart(1);
          }}
          className={`px-6 py-2 text-xs uppercase tracking-wider font-bold border-t border-x transition-all duration-300 ${
            activeTab === 'equipment'
              ? 'bg-sao-slate border-sao-blue text-sao-blue shadow-sao-glow'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-sao-slate/20'
          } sao-clip-tab`}
          style={{ marginBottom: '-1px' }}
        >
          🔨 Weaponry & Accessories
        </button>
        <button
          onClick={() => setActiveTab('costs')}
          className={`px-6 py-2 text-xs uppercase tracking-wider font-bold border-t border-x transition-all duration-300 ${
            activeTab === 'costs'
              ? 'bg-sao-slate border-sao-blue text-sao-blue shadow-sao-glow'
              : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-sao-slate/20'
          } sao-clip-tab`}
          style={{ marginBottom: '-1px' }}
        >
          🧮 Cost Planner
        </button>
      </div>

      {activeTab === 'costs' ? (
        <CostPlanner />
      ) : activeTab === 'suits' ? (
        /* SUITS VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Suit Directory Grid (Left) */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {equipmentSuits && equipmentSuits.map(suit => {
                const isSelected = selectedSuit?.flag === suit.flag;
                return (
                  <div
                    key={suit.flag}
                    onClick={() => setSelectedSuit(suit)}
                    className={`p-4 bg-sao-slate/30 border transition-all duration-300 cursor-pointer rounded flex flex-col justify-between h-[100px] ${
                      isSelected
                        ? 'border-sao-blue bg-sao-slate/70 shadow-sao-glow scale-[1.02]'
                        : 'border-sao-border hover:border-sao-blue/40 hover:bg-sao-slate/50'
                    } sao-clip-poly`}
                  >
                    <div>
                      <h4 className="font-black text-slate-100 text-xs">
                        {suit.name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-mono mt-1 leading-relaxed">
                        Attribute Bonus: <span className="text-sao-green">{suit.desc}</span>
                      </p>
                    </div>

                    <div className="flex justify-between items-center border-t border-sao-border/30 pt-1.5 text-[9px] font-mono text-slate-500">
                      <span>Equip Requirement</span>
                      <span className="text-sao-blue font-bold">{suit.condition} pieces</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Suit Details (Right) */}
          <div className="lg:col-span-6">
            {selectedSuit ? (
              <div className="bg-sao-slate/70 border border-sao-blue/40 p-6 rounded-lg shadow-sao-glow space-y-6 relative hologram-grid">
                <div className="border-b border-sao-blue/30 pb-4">
                  <span className="text-[9px] text-sao-blue font-bold tracking-widest block uppercase">LEGENDARY ARMAMENT SET SPECIFICATION</span>
                  <h3 className="text-lg font-black text-slate-100 mt-1">{selectedSuit.name}</h3>
                </div>

                <div className="space-y-4 text-xs">
                  {/* Status HUD Block */}
                  <div className="bg-sao-dark border border-sao-border p-4 rounded space-y-2">
                    <span className="text-slate-500 uppercase text-[9px] block">Active Bonus Formula</span>
                    <div className="text-slate-200 text-sm font-black flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-sao-green animate-pulse" />
                      {selectedSuit.desc}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed font-mono pt-1">
                      Equipping {selectedSuit.condition} matching pieces of this set activates a global status payload of <span className="text-sao-green">{selectedSuit.desc}</span>.
                    </p>
                  </div>

                  {/* Technical Coordinates */}
                  <div className="border-t border-sao-border/50 pt-4 text-[10px] text-slate-500 font-mono space-y-1">
                    <div>Suit Index Code: <span className="text-slate-400">Flag {selectedSuit.flag}</span></div>
                    <div>Required Set Pieces: <span className="text-slate-400">{selectedSuit.condition} slots</span></div>
                    <div>Attribute Value Code: <span className="text-slate-400">{selectedSuit.attrValue || selectedSuit.attrPercent * 100 + '%'}</span></div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-sao-slate/20 border border-dashed border-sao-border p-8 rounded-lg text-center h-[250px] flex flex-col items-center justify-center">
                <Hammer className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
                <h3 className="font-bold text-slate-300 text-sm">Select Armament Suit</h3>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* INDIVIDUAL EQUIPMENT VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Equipment Slots selector HUD */}
          <div className="lg:col-span-12 flex flex-wrap gap-2 border-b border-sao-border/50 pb-3">
            {Object.keys(PART_NAMES).map(key => {
              const partId = parseInt(key);
              const part = PART_NAMES[partId];
              const PartIcon = part.icon;
              return (
                <button
                  key={partId}
                  onClick={() => {
                    setSelectedPart(partId);
                    setSelectedEquip(null);
                  }}
                  className={`flex items-center gap-1.5 px-4 py-1.5 border text-xs font-bold rounded transition-all duration-300 ${
                    selectedPart === partId
                      ? 'border-sao-blue bg-sao-blue/10 text-sao-blue shadow-sao-glow'
                      : 'border-sao-border text-slate-400 hover:border-sao-blue/30 hover:text-slate-200'
                  }`}
                >
                  <PartIcon className="h-3.5 w-3.5" /> {part.name}
                </button>
              );
            })}
          </div>

          {/* Equipment list grid */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
              {filteredEquipments.map(eq => {
                const colClass = QUALITY_COLORS[eq.quality] || QUALITY_COLORS[1];
                const isSelected = selectedEquip?.cfgEquipmentId === eq.cfgEquipmentId;
                return (
                  <div
                    key={eq.cfgEquipmentId}
                    onClick={() => setSelectedEquip(eq)}
                    className={`p-3 bg-sao-slate/30 border transition-all duration-300 cursor-pointer rounded flex flex-col justify-between h-[90px] ${
                      isSelected
                        ? 'border-sao-blue bg-sao-slate/70 shadow-sao-glow scale-[1.02]'
                        : 'border-sao-border hover:border-sao-blue/40 hover:bg-sao-slate/50'
                    } sao-clip-poly`}
                  >
                    <div>
                      <h4 className="font-black text-slate-100 text-xs line-clamp-1">
                        {eq.name}
                      </h4>
                      <p className="text-[9px] text-slate-500 font-mono mt-0.5">
                        Slot: {PART_NAMES[eq.part]?.name}
                      </p>
                    </div>

                    <div className="flex justify-between items-center border-t border-sao-border/30 pt-1 text-[9px] font-mono text-slate-500">
                      <span>Rarity Tier</span>
                      <span className={`font-black ${colClass.split(' ')[0]}`}>
                        {eq.quality === 5 ? 'Legendary' : eq.quality === 4 ? 'Epic' : 'Rare'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Equipment specs view (Right) */}
          <div className="lg:col-span-6">
            {selectedEquip ? (
              <div className="bg-sao-slate/70 border border-sao-blue/40 p-6 rounded-lg shadow-sao-glow space-y-6 relative hologram-grid">
                <div className="border-b border-sao-blue/30 pb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] text-sao-blue font-bold tracking-widest uppercase">ARMAMENT HUD BLUEPRINT</span>
                    <span className="text-[10px] text-slate-500 font-mono">ID: #{selectedEquip.cfgEquipmentId}</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-100 mt-1">{selectedEquip.name}</h3>
                </div>

                <div className="space-y-4 text-xs font-mono">
                  {/* Status stats specs */}
                  <div className="space-y-2">
                    <span className="text-sao-blue font-bold text-[10px] uppercase block">Base Stat Offsets</span>
                    <div className="grid grid-cols-2 gap-2 bg-sao-dark p-3 rounded border border-sao-border text-[11px] text-slate-300">
                      <div>Part Position: <span className="text-slate-100 font-bold">{PART_NAMES[selectedEquip.part]?.name}</span></div>
                      <div>Base Level Requirement: <span className="text-slate-100 font-bold">Lv. {selectedEquip.level || 0}</span></div>
                      <div className="mt-1">Dismantle Output: <span className="text-slate-100 font-bold">Decompose Type {selectedEquip.decomposeType}</span></div>
                    </div>
                  </div>

                  {selectedEquip.desc && (
                    <div className="space-y-1">
                      <span className="text-sao-blue font-bold text-[10px] uppercase block">Armament Description</span>
                      <p className="bg-sao-dark/40 border border-sao-border p-3 rounded text-slate-400 text-[11px] leading-relaxed">
                        {selectedEquip.desc}
                      </p>
                    </div>
                  )}

                  {/* Growth specs info box */}
                  <div className="bg-sao-blue/5 border border-sao-blue/30 p-4 rounded text-slate-400 leading-relaxed text-[11px]">
                    <div className="flex gap-2 items-start">
                      <AlertTriangle className="h-4 w-4 text-sao-blue flex-shrink-0 mt-0.5" />
                      <p>
                        This arm is fully compatible with Smithy Level Forging recipes and dynamic refinement stones.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-sao-slate/20 border border-dashed border-sao-border p-8 rounded-lg text-center h-[250px] flex flex-col items-center justify-center">
                <Hammer className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
                <h3 className="font-bold text-slate-300 text-sm">Select Armament Blueprint</h3>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
