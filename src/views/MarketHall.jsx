import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum } from '../lib/calc';

export default function MarketHall() {
  const { shopTimed, shopTimedSeries, shopTimedLottery, products, swops, equipmentUpgrades, equipmentTrains, gearMasters, rings, smithyForgeEquipment, smithyDecompose, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('timed');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  const timed = useMemo(() => (shopTimed || []).filter((s) =>
    String(s.cfgShopTimedId).includes(q) || String(s.series || '').includes(q)).slice(0, 150), [shopTimed, q]);
  const swopRows = useMemo(() => (swops || []).filter((s) =>
    String(s.getItemId || '').includes(q) || String(s.costItemId || '').includes(q)).slice(0, 150), [swops, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Economy" title="Market Hall — Timed Shops & Exchange" desc="Flash-sale series with lottery odds, top-up products, NPC exchange (swop) ratios, forge tables and upgrade ladders." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Market tables">
        {[['timed', `Timed shops (${shopTimed?.length || 0})`], ['swop', `Exchange (${swops?.length || 0})`], ['forge', 'Forge & Upgrade'], ['series', `Series (${shopTimedSeries?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter by id…" right={<span>{products?.length || 0} products · {rings?.length || 0} rings</span>} />

      {tab === 'timed' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {timed.map((s) => (
            <div key={s.cfgShopTimedId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="flex justify-between text-slate-300"><span className="font-bold">#{s.cfgShopTimedId} · S{s.series}</span><span className="text-sao-blue font-bold">{formatNum(s.price)} {itemName(s.costItemId)}</span></div>
              <div className="text-slate-500 mt-0.5">Gets: {(s.items || []).slice(0, 4).map((id, i) => `${itemName(id)}×${formatNum((s.itemAmounts || s.amounts || [])[i])}`).join(' · ')}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'swop' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {swopRows.map((s) => (
            <div key={s.cfgSwopId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between gap-2">
              <span className="text-slate-300">{itemName(s.costItemId)} ×{formatNum(s.costItemAmount)} →</span>
              <span className="text-sao-green font-bold">{itemName(s.getItemId)} ×{formatNum(s.getItemAmount)}</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'forge' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Equipment upgrade ({equipmentUpgrades?.length || 0}) · train ({equipmentTrains?.length || 0})</h3>
            {(equipmentUpgrades || []).slice(0, 40).map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">P{r.part} Q{r.quality} Lv{r.level}: {(r.items || []).map((id, i) => `${itemName(id)}×${(r.itemAmounts || [])[i]}`).join(', ')}</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-4 mb-2">Forge equipment ({smithyForgeEquipment?.length || 0}) · decompose ({smithyDecompose?.length || 0})</h3>
            {(smithyForgeEquipment || []).slice(0, 20).map((r) => <div key={r.cfgSmithyForgeEquipmentId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">#{r.cfgSmithyForgeEquipmentId} P{r.part} Lv{r.level}</div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Gear mastery ({gearMasters?.length || 0}) · rings ({rings?.length || 0}) · products ({products?.length || 0})</h3>
            {(gearMasters || []).map((g) => <div key={g.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">T{g.type} Lv{g.level} [{g.minRange}-{g.maxRange}]: {g.desc}</div>)}
            {(rings || []).map((r, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">{r.name}: {r.desc}</div>)}
            {(products || []).map((p) => <div key={p.cfgProductId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">{p.name} — ${p.price} (+{p.vipExp} VIP XP)</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-3 mb-1">Lottery odds ({shopTimedLottery?.length || 0})</h3>
            {(shopTimedLottery || []).slice(0, 20).map((l) => <div key={l.recordId} className="text-slate-500">Shop #{l.cfgShopTimedId}: {itemName(l.cfgItemId)}×{l.amount} w{l.weight}</div>)}
          </div>
        </div>
      )}
      {tab === 'series' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {(shopTimedSeries || []).map((s) => (
            <div key={s.series} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="font-bold text-slate-200">{s.name || `Series ${s.series}`} <span className="text-slate-500 font-mono">T{s.type}</span></div>
              <p className="text-[11px] text-slate-400 font-mono mt-1">{s.desc}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
