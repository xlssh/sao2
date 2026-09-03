import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Search, Eye, Filter, Sparkles, ShoppingCart, HelpCircle } from 'lucide-react';

const QUALITY_STYLES = {
  1: { name: 'Common', border: 'border-slate-500/40', text: 'text-slate-400', glow: '', bg: 'bg-slate-500/10' },
  2: { name: 'Uncommon', border: 'border-sao-green/50', text: 'text-sao-green', glow: 'shadow-sao-glow-green', bg: 'bg-sao-green/10' },
  3: { name: 'Rare', border: 'border-sao-blue/50', text: 'text-sao-blue', glow: 'shadow-sao-glow', bg: 'bg-sao-blue/10' },
  4: { name: 'Epic', border: 'border-sao-purple/50', text: 'text-sao-purple', glow: 'shadow-[0_0_10px_rgba(176,38,255,0.4)]', bg: 'bg-sao-purple/10' },
  5: { name: 'Legendary', border: 'border-sao-orange/50', text: 'text-sao-orange', glow: 'shadow-sao-glow-orange', bg: 'bg-sao-orange/10' },
  6: { name: 'Mythic', border: 'border-sao-red/50', text: 'text-sao-red', glow: 'shadow-[0_0_12px_rgba(255,42,42,0.5)]', bg: 'bg-sao-red/10' }
};

import { useSearchParams } from 'react-router-dom';

export default function ItemIndex() {
  const { items, chests, itemProvs, loading, error } = useGameData();
  const [params] = useSearchParams();

  const [search, setSearch] = useState(params.get('q') || '');
  const [selectedQuality, setSelectedQuality] = useState('all');
  const [selectedItem, setSelectedItem] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 60;

  // Filter items
  const filteredItems = useMemo(() => {
    if (!items) return [];
    return items.filter(item => {
      // Hide empty/dummy system placeholder records
      if (!item.name || item.name === 'Jackpot') return false;

      const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase()) || 
                            (item.desc || '').toLowerCase().includes(search.toLowerCase());
      const matchesQuality = selectedQuality === 'all' || item.quality === parseInt(selectedQuality);

      return matchesSearch && matchesQuality;
    }).sort((a, b) => {
      // Prioritize high quality first
      return b.quality - a.quality || a.cfgItemId - b.cfgItemId;
    });
  }, [items, search, selectedQuality]);

  // Reset page when search or filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [search, selectedQuality]);

  // Pagination calculations
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  const paginatedItems = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredItems.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredItems, currentPage]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ DECRYPTING CENTRAL INVENTORY DATABASES...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse items database: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Immersive HUD Filter panel */}
      <div className="bg-sao-slate/40 border border-sao-border p-4 rounded-lg flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-64">
          <input 
            type="text"
            placeholder="Search items, cards, ores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sao-dark border border-sao-border rounded pl-10 pr-4 py-1.5 text-sm text-slate-100 focus:outline-none focus:border-sao-blue focus:shadow-sao-glow"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        </div>

        <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
          <select 
            value={selectedQuality}
            onChange={(e) => setSelectedQuality(e.target.value)}
            className="bg-sao-dark border border-sao-border text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-sao-blue"
          >
            <option value="all">Rarities: All</option>
            <option value="1">Common (White)</option>
            <option value="2">Uncommon (Green)</option>
            <option value="3">Rare (Blue)</option>
            <option value="4">Epic (Purple)</option>
            <option value="5">Legendary (Orange)</option>
            <option value="6">Mythic (Red)</option>
          </select>

          <span className="text-[10px] text-slate-500 font-mono">
            {filteredItems.length} items logged
          </span>
        </div>
      </div>

      {/* Main Grid & Tooltip Detail Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Item Icons Directory (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-4">
          {filteredItems.length === 0 ? (
            <div className="text-center p-12 bg-sao-slate/10 border border-dashed border-sao-border rounded">
              <p className="text-sm text-slate-500">No items detected with these tracking filters.</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3 max-h-[500px] overflow-y-auto pr-1">
                {paginatedItems.map(item => {
                  const style = QUALITY_STYLES[item.quality] || QUALITY_STYLES[1];
                  const isSelected = selectedItem?.cfgItemId === item.cfgItemId;
                  return (
                    <div 
                      key={item.cfgItemId}
                      onClick={() => setSelectedItem(item)}
                      className={`p-2 bg-sao-slate/30 border aspect-square rounded flex flex-col items-center justify-between cursor-pointer transition-all duration-300 ${style.glow} ${
                        isSelected 
                          ? 'border-sao-blue scale-[1.04] bg-sao-slate/80 shadow-sao-glow' 
                          : `${style.border} hover:border-sao-blue/50 hover:bg-sao-slate/40`
                      } sao-clip-poly`}
                    >
                      <span className="text-[8px] text-slate-500 font-mono">#{item.cfgItemId}</span>
                      
                      <div className="text-center font-bold text-[10px] leading-tight text-slate-200 truncate w-full px-1">
                        {item.name}
                      </div>

                      <span className={`text-[8px] font-black uppercase tracking-wider ${style.text}`}>
                        {style.name}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Holographic pagination links */}
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 pt-4">
                  <button
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    className="px-4 py-1 border border-sao-border rounded text-xs hover:border-sao-blue disabled:opacity-30 disabled:hover:border-sao-border font-bold text-slate-300"
                  >
                    ◄ PREV
                  </button>
                  <span className="text-xs font-mono text-sao-blue font-bold px-3">
                    PAGE {currentPage} / {totalPages}
                  </span>
                  <button
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    className="px-4 py-1 border border-sao-border rounded text-xs hover:border-sao-blue disabled:opacity-30 disabled:hover:border-sao-border font-bold text-slate-300"
                  >
                    NEXT ►
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Detailed Item Hover Card (Right 5-columns) */}
        <div className="lg:col-span-5">
          {selectedItem ? (
            (() => {
              const style = QUALITY_STYLES[selectedItem.quality] || QUALITY_STYLES[1];
              const id = selectedItem.cfgItemId;
              const inChests = (chests || []).filter((c) => (c.items || []).includes(id)).slice(0, 12);
              const provs = (itemProvs || []).filter((p) =>
                String(p.provValue).includes(String(id)) || (p.name || '').toLowerCase().includes((selectedItem.name || '').toLowerCase())).slice(0, 12);
              return (
                <div className={`bg-sao-slate/80 border p-6 rounded-lg space-y-6 relative hologram-grid transition-all duration-300 ${style.border} ${style.glow}`}>
                  
                  {/* Item Header */}
                  <div className="border-b border-sao-border/50 pb-4 flex justify-between items-start">
                    <div>
                      <span className={`text-[9px] font-black uppercase tracking-widest ${style.text}`}>
                        {style.name} MODULE ITEM
                      </span>
                      <h3 className={`text-lg font-black mt-1 ${style.text}`}>{selectedItem.name}</h3>
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">Catalog: #{selectedItem.cfgItemId}</span>
                  </div>

                  {/* Core specifications */}
                  <div className="space-y-4 text-xs font-mono">
                    <div className="space-y-1">
                      <span className="text-sao-blue font-bold text-[10px] uppercase block">Description / Specifications</span>
                      <p className="bg-sao-dark/50 border border-sao-border p-4 rounded text-slate-300 text-[11px] leading-relaxed">
                        {selectedItem.desc || 'No utility descriptions registered in system databases.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-sao-dark/40 border border-sao-border p-3 rounded">
                        <span className="text-slate-500 block text-[9px] uppercase">Market Sellable</span>
                        <span className="font-bold text-slate-300 flex items-center gap-1 mt-1">
                          <ShoppingCart className="h-3.5 w-3.5" /> 
                          {selectedItem.canSell ? `Yes (${selectedItem.price} Cor)` : 'No'}
                        </span>
                      </div>
                      <div className="bg-sao-dark/40 border border-sao-border p-3 rounded">
                        <span className="text-slate-500 block text-[9px] uppercase">Usable Asset</span>
                        <span className="font-bold text-slate-300 mt-1 block">
                          {selectedItem.canUse ? 'Yes (Activate payload)' : 'No'}
                        </span>
                      </div>
                    </div>

                    {selectedItem.provTypes && selectedItem.provTypes.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-sao-blue font-bold text-[10px] uppercase block">Dungeon provenance Coordinates</span>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedItem.provTypes.map((type, idx) => (
                            <span 
                              key={idx}
                              className="bg-sao-dark border border-sao-border text-slate-400 px-2.5 py-0.5 rounded text-[10px]"
                            >
                              Coord Type: {type}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-sao-blue font-bold text-[10px] uppercase block">Where to farm ({inChests.length + provs.length})</span>
                      {(inChests.length === 0 && provs.length === 0) && (
                        <p className="text-[10px] text-slate-500">No chest or drop-source rows reference this item.</p>
                      )}
                      {inChests.map((c) => (
                        <div key={c.cfgChestId} className="text-[10px] text-slate-400">📦 Chest #{c.cfgChestId} (type {c.type})</div>
                      ))}
                      {provs.map((p) => (
                        <div key={p.provId} className="text-[10px] text-slate-400">🌍 {p.name} <span className="text-slate-600">{p.provType}:{String(p.provValue).slice(0, 32)}</span></div>
                      ))}
                    </div>

                    <div className="border-t border-sao-border/50 pt-4 text-[9px] text-slate-500 space-y-1">
                      <div>Raw Icon Asset: <span className="text-slate-400">icon_{selectedItem.icon}.png</span></div>
                      <div>Item Type Tag: <span className="text-slate-400">Class {selectedItem.type}</span></div>
                      <div>Permitted Level Minimum: <span className="text-slate-400">Lv. {selectedItem.level || 1}</span></div>
                    </div>
                  </div>
                </div>
              );
            })()
          ) : (
            <div className="bg-sao-slate/20 border border-dashed border-sao-border p-8 rounded-lg text-center h-[350px] flex flex-col items-center justify-center">
              <Sparkles className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
              <h3 className="font-bold text-slate-300 text-sm">Select Inventory Node</h3>
              <p className="text-xs text-slate-500 max-w-[200px] mt-2">
                Select any item node from the dynamic catalogue grid on the left to analyze description tooltips, quality specifications, and market values.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
