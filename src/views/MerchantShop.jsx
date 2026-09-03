import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { ShoppingBag, Search, Tag, DollarSign } from 'lucide-react';

const SHOP_NAMES = {
  1: 'Diamond General Store',
  2: 'Arena / Honor Shop',
  3: 'Guild contribution Store',
  4: 'Labyrinth / Chaos Shop'
};

const QUALITY_COLORS = {
  1: 'text-slate-400 border-slate-500/20',
  2: 'text-sao-green border-sao-green/20',
  3: 'text-sao-blue border-sao-blue/20',
  4: 'text-sao-purple border-sao-purple/20',
  5: 'text-sao-orange border-sao-orange/20',
  6: 'text-sao-red border-sao-red/20'
};

export default function MerchantShop() {
  const { shops, items, loading, error } = useGameData();

  const [selectedShopType, setSelectedShopType] = useState(1); // Default: Diamond Store
  const [params] = useSearchParams();
  const [search, setSearch] = useState(params.get('q') || '');

  // Index items map for lightning-fast lookups
  const itemsMap = useMemo(() => {
    if (!items) return {};
    const map = {};
    items.forEach(item => {
      map[item.cfgItemId] = item;
    });
    return map;
  }, [items]);

  // Filter shop items
  const filteredShopItems = useMemo(() => {
    if (!shops) return [];
    
    return shops.filter(shop => {
      // Group by shop type
      if (shop.type !== selectedShopType) return false;

      // Search by item name or cost item name
      const targetItem = itemsMap[shop.cfgItemId];
      if (!targetItem) return false;

      const matchesSearch = targetItem.name.toLowerCase().includes(search.toLowerCase());
      return matchesSearch;
    }).sort((a, b) => a.idx - b.idx);
  }, [shops, selectedShopType, search, itemsMap]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ ALIGNING COALITION COMMERCE PROTOCOLS...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse Merchant store ledger: {error}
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
              <ShoppingBag className="h-5 w-5" /> MERCHANT STORE INDEX
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Browse standard pricing grids, evaluate store exchange ratios, and track high-value progression assets.
            </p>
          </div>

          <div className="relative w-full md:w-64">
            <input 
              type="text" 
              placeholder="Search items sold..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sao-blue"
            />
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>
        </div>
      </div>

      {/* Shop Category Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#1f2e46] pb-3">
        {Object.keys(SHOP_NAMES).map(key => {
          const sType = parseInt(key);
          return (
            <button
              key={sType}
              onClick={() => setSelectedShopType(sType)}
              className={`px-4 py-1.5 border text-xs font-bold rounded transition-all ${
                selectedShopType === sType
                  ? 'border-sao-blue bg-sao-blue/10 text-sao-blue shadow-sao-glow'
                  : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'
              }`}
            >
              {SHOP_NAMES[sType]}
            </button>
          );
        })}
      </div>

      {/* Grid listing items */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1">
        {filteredShopItems.length === 0 ? (
          <div className="col-span-3 text-center p-12 bg-sao-slate/10 border border-dashed border-[#1f2e46] rounded">
            <p className="text-xs text-slate-500 font-mono">No items found matching the filter criteria.</p>
          </div>
        ) : (
          filteredShopItems.map(shop => {
            const item = itemsMap[shop.cfgItemId];
            const costItem = itemsMap[shop.costItemId];
            const colorClass = QUALITY_COLORS[item?.quality] || QUALITY_COLORS[1];

            return (
              <div 
                key={shop.cfgItemId}
                className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex flex-col justify-between h-[125px] hover:border-sao-blue/40 transition-all"
              >
                <div>
                  <div className="flex justify-between items-center text-[9px] font-mono text-slate-500">
                    <span>Index #{shop.idx}</span>
                    <span>Item ID #{shop.cfgItemId}</span>
                  </div>

                  <h4 className={`text-xs font-black uppercase mt-1.5 line-clamp-1 ${colorClass.split(' ')[0]}`}>
                    {item ? item.name : 'Unknown Item'}
                  </h4>
                  <p className="text-[10px] text-slate-400 font-mono line-clamp-1 mt-0.5">
                    {item ? item.desc : 'No description template available.'}
                  </p>
                </div>

                <div className="border-t border-[#1f2e46]/40 pt-2 flex justify-between items-center text-[10px] font-mono">
                  <span className="text-slate-500 uppercase text-[9px] flex items-center gap-1">
                    <Tag className="h-3 w-3" /> Retail Price
                  </span>
                  <span className="text-sao-blue font-black flex items-center gap-1 text-[11px]">
                    {shop.price.toLocaleString()} {costItem ? costItem.name : 'Cor'}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
