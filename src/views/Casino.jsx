import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum, weightToProb, expectedPulls } from '../lib/calc';

function useItemName(items) {
  return useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => (id === 0 ? '—' : m[id] || `#${id}`);
  }, [items]);
}

function OddsTable({ rows, itemName, q }) {
  const groups = useMemo(() => {
    const by = new Map();
    for (const r of rows || []) {
      const tid = r.cfgActivityTemplateId;
      if (!by.has(tid)) by.set(tid, []);
      by.get(tid).push(r);
    }
    return [...by.entries()].filter(([tid]) => !q || String(tid).includes(q)).slice(0, 30);
  }, [rows, q]);
  return (
    <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1">
      {groups.map(([tid, list]) => {
        const total = list.reduce((a, r) => a + (r.weight || 0), 0) || 1;
        return (
          <div key={tid} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <div className="font-bold text-slate-200 mb-1">Event template #{tid} · {list.length} outcomes</div>
            {list.slice(0, 24).map((r, i) => {
              const p = weightToProb(r.weight, total);
              return (
                <div key={i} className="flex justify-between border-b border-[#1f2e46]/30 py-0.5">
                  <span className="text-slate-400">{itemName(r.cfgItemId)} ×{formatNum(r.amount)}{r.tag ? ` · tag ${r.tag}` : ''}</span>
                  <span className="text-sao-blue">{(p * 100).toFixed(2)}% <span className="text-slate-600">E≈{formatNum(Math.round(expectedPulls(p) || 0))}</span></span>
                </div>
              );
            })}
          </div>
        );
      })}
      {groups.length === 0 && <p className="text-slate-500 text-xs font-mono">No groups match.</p>}
    </div>
  );
}

export default function Casino() {
  const { roulettes, slots, treasures, treasureEspecial, forgeClasses, boosts, adverts, activityTemplates, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('roulette');
  const itemName = useItemName(items);

  const templateName = useMemo(() => {
    const m = {};
    (activityTemplates || []).forEach((t) => { m[t.cfgActivityTemplateId] = t.name; });
    return (id) => m[id] || `Template #${id}`;
  }, [activityTemplates]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Event EV" title="Event Casino" desc="Roulette, slots, treasure hunts, forge-class steps and boosts — real weight→probability math with expected pulls per prize. Pull/no-pull advice, not vibes." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Event casino tables">
        {[['roulette', `Roulette (${roulettes?.length || 0})`], ['slots', `Slots (${slots?.length || 0})`], ['treasure', `Treasure (${(treasures?.length || 0) + (treasureEspecial?.length || 0)})`], ['forge', `Forge class (${forgeClasses?.length || 0})`], ['boosts', `Boosts (${boosts?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter by template id…" right={<span>{adverts?.length || 0} adverts tracked</span>} />

      {tab === 'roulette' && <OddsTable rows={roulettes} itemName={itemName} q={q} />}
      {tab === 'slots' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(slots || []).filter((s) => !q || String(s.cfgActivitySlotId).includes(q)).slice(0, 120).map((s) => (
            <div key={s.cfgActivitySlotId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="text-slate-300 font-bold">Slot #{s.cfgActivitySlotId} · {s.category}</div>
              <div className="text-slate-500">{itemName(s.cfgItemId)} ×{formatNum(s.amount)} · w{s.weight} · {JSON.stringify(s.results)?.slice(0, 60)}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'treasure' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Treasure picks ({treasures?.length || 0})</h3>
            {(treasures || []).filter((t) => !q || String(t.cfgActivityTemplateId).includes(q)).map((t) => {
              const group = (treasures || []).filter((x) => x.cfgActivityTemplateId === t.cfgActivityTemplateId);
              const total = group.reduce((a, x) => a + (x.weight || 0), 0) || 1;
              return <div key={t.cfgTreasureId} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span className="text-slate-400">{templateName(t.cfgActivityTemplateId)}: {itemName(t.cfgItemId)}×{t.amount}{t.especial ? ' ★especial' : ''}</span><span className="text-sao-blue">{(weightToProb(t.weight, total) * 100).toFixed(2)}%</span></div>;
            })}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Especial milestones ({treasureEspecial?.length || 0})</h3>
            {(treasureEspecial || []).map((t) => <div key={t.cfgTreasureEspecialId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Step ≥{t.minStep}: {itemName(t.cfgItemId)}×{t.amount} <span className="text-slate-600">({templateName(t.cfgActivityTemplateId)})</span></div>)}
          </div>
        </div>
      )}
      {tab === 'forge' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
          <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Forge-class step costs ({forgeClasses?.length || 0})</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[440px] overflow-y-auto">
            {(forgeClasses || []).map((f, i) => <div key={i} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded text-slate-400">{templateName(f.cfgActivityTemplateId)} · Q{itemName(f.qualityCostItemId)}×{f.qualityCostItemAmount} · T{itemName(f.typeCostItemId)}×{f.typeCostItemAmount}</div>)}
          </div>
        </div>
      )}
      {tab === 'boosts' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {(boosts || []).map((b) => (
            <div key={b.cfgBoostId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="font-bold text-slate-200">{b.name} <span className="text-slate-500 font-mono">· {b.lastMinutes} min</span></div>
              <p className="text-[11px] text-slate-400 font-mono mt-1">{b.desc}</p>
              <p className="text-[10px] font-mono text-sao-blue mt-1">Cost: {(b.costItems || []).map((id, i) => `${itemName(id)}×${(b.costItemAmounts || [])[i]}`).join(', ')}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
