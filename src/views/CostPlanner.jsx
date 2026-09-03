import React, { useMemo, useState } from 'react';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum, sumCosts } from '../lib/calc';

const PARTS = { 1: 'Weapon', 2: 'Necklace', 3: 'Ring', 4: 'Helmet', 5: 'Breastplate', 6: 'Legguards' };
const QUALS = { 3: 'Rare', 4: 'Epic', 5: 'Legendary' };

export default function CostPlanner() {
  const { equipmentUpgrades, equipmentTrains, smithyForgeEquipment, smithyDecompose, gearMasters, rings, items } = useGameData();
  const [part, setPart] = useState(1);
  const [quality, setQuality] = useState(5);
  const [from, setFrom] = useState(50);
  const [to, setTo] = useState(80);
  const [tab, setTab] = useState('upgrade');
  const [q, setQ] = useState('');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => (id === 0 ? '—' : m[id] || `#${id}`);
  }, [items]);

  const ladder = useMemo(() => (equipmentUpgrades || [])
    .filter((r) => r.part === part && r.quality === quality)
    .sort((a, b) => a.level - b.level), [equipmentUpgrades, part, quality]);

  const totals = useMemo(() => sumCosts(ladder, { from, to: to - 1 }), [ladder, from, to]);

  const trains = useMemo(() => (equipmentTrains || []).filter((t) =>
    `${t.attrType} ${t.trainType}`.includes(q)).slice(0, 40), [equipmentTrains, q]);
  const forges = useMemo(() => (smithyForgeEquipment || []).filter((f) =>
    f.part === part && (!q || JSON.stringify(f).toLowerCase().includes(q.toLowerCase()))).slice(0, 40), [smithyForgeEquipment, part, q]);
  const decomp = useMemo(() => (smithyDecompose || []).filter((d) =>
    (!q || JSON.stringify(d).toLowerCase().includes(q.toLowerCase()))).slice(0, 40), [smithyDecompose, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Smithy planner" title="Upgrade Cost Planner" desc="Total materials for an equipment level range, plus forge odds, decompose returns, train bands, mastery and rings." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Smithy planner tables">
        {[['upgrade', 'Level costs'], ['forge', 'Forge & decompose'], ['train', 'Train bands'], ['mastery', 'Mastery & rings']].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>

      {tab === 'upgrade' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-3 text-xs font-mono">
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">Part</span>
                <select value={part} onChange={(e) => setPart(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200">
                  {Object.entries(PARTS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">Quality</span>
                <select value={quality} onChange={(e) => setQuality(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200">
                  {Object.entries(QUALS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">From level</span>
                <input type="number" value={from} onChange={(e) => setFrom(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">To level</span>
                <input type="number" value={to} onChange={(e) => setTo(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
            </div>
            <p className="text-slate-500 text-[11px]">{ladder.length} ladder rows for {PARTS[part]} · {QUALS[quality]}. Range costing sums every row with level in [from, to).</p>
          </div>
          <div className="p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Total materials Lv {from} → {to}</h3>
            {to <= from ? <p className="text-sao-red">Target must exceed current level.</p>
              : totals.length === 0 ? <p className="text-slate-500">No ladder rows in this range.</p>
              : totals.map((t) => <div key={t.id} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span className="text-slate-300">{itemName(t.id)}</span><span className="text-sao-blue font-bold">×{formatNum(t.amount)}</span></div>)}
          </div>
        </div>
      )}

      {tab === 'forge' && (
        <div className="space-y-3">
          <FilterBar value={q} onChange={setQ} placeholder="Filter forge / decompose…" right={<span>{smithyForgeEquipment?.length || 0} forge rows · {smithyDecompose?.length || 0} decompose rows</span>} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[440px] overflow-y-auto">
              <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Forge recipes ({PARTS[part]})</h3>
              {forges.map((f) => <div key={f.cfgSmithyForgeEquipmentId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">#{f.cfgSmithyForgeEquipmentId} Q-probs {JSON.stringify(f.qualityProbs)} · {(f.items || []).map((id, i) => `${itemName(id)}×${(f.itemAmounts || [])[i]}`).join(', ')}</div>)}
            </div>
            <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[440px] overflow-y-auto">
              <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Decompose returns</h3>
              {decomp.map((d) => <div key={d.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">T{d.type} Lv{d.level} Q{d.quality}: {(d.items || []).map((id, i) => `${itemName(id)}×${(d.itemAmounts || [])[i]}@${(d.itemProbs || [])[i]}%`).join(', ')}</div>)}
            </div>
          </div>
        </div>
      )}

      {tab === 'train' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
          <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Equipment train bands ({equipmentTrains?.length || 0})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[440px] overflow-y-auto">
            {trains.map((t, i) => <div key={i} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded text-slate-400">Attr {t.attrType} · Lv {t.minLevel}-{t.maxLevel} · max {t.attrValueMax}</div>)}
          </div>
        </div>
      )}

      {tab === 'mastery' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[440px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Gear mastery ({gearMasters?.length || 0})</h3>
            {(gearMasters || []).map((g) => <div key={g.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">T{g.type} Lv{g.level} [{g.minRange}-{g.maxRange}]: {g.desc}</div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[440px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Rings ({rings?.length || 0})</h3>
            {(rings || []).map((r, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1"><span className="text-slate-300">{r.name}</span> <span className="text-slate-500">{r.desc}</span></div>)}
          </div>
        </div>
      )}
    </div>
  );
}
