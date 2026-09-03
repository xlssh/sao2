import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum } from '../lib/calc';

export default function QuestBoard() {
  const { quests, questBounty, questLoop, questWanted, questWantedArmy, questWantedArmyEnhance, questWantedReward, checkIns, welfares, sevenDays, chests, itemProvs, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('bounty');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  const bounty = useMemo(() => (questBounty || []).filter((b) =>
    String(b.cfgQuestBountyId).includes(q) || String(b.quality || '').includes(q)).slice(0, 150), [questBounty, q]);
  const wanted = useMemo(() => (questWanted || []).filter((w) =>
    (w.name || '').toLowerCase().includes(q.toLowerCase()) || String(w.cfgQuestWantedId).includes(q)).slice(0, 100), [questWanted, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Daily loop" title="Quest Board & Rewards Calendar" desc="Bounty board, wanted hunts, loop rewards, check-ins, welfare steps, chests and drop provenance." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Quest tables">
        {[['bounty', `Bounty (${questBounty?.length || 0})`], ['wanted', `Wanted (${questWanted?.length || 0})`], ['waves', `Waves (${questWantedArmy?.length || 0})`], ['calendar', `Check-in/Welfare (${(checkIns?.length || 0) + (welfares?.length || 0)})`], ['chests', `Chests (${chests?.length || 0})`], ['prov', `Drop sources (${itemProvs?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter current tab…" right={<span>{(questLoop?.length || 0)} loop tiers · {(sevenDays?.length || 0)} 7-day steps</span>} />

      {tab === 'bounty' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {bounty.map((b) => (
            <div key={b.cfgQuestBountyId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="flex justify-between text-slate-300"><span className="font-bold">#{b.cfgQuestBountyId} · Q{b.quality} · {b.completeType}:{formatNum(b.completeValue)}</span><span className="text-slate-500">wt {b.weight}</span></div>
              <div className="text-slate-500 mt-0.5">{(b.rewardItems || []).slice(0, 4).map((id, i) => `${itemName(id)}×${formatNum((b.rewardItemAmounts || [])[i])}`).join(' · ')}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'wanted' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
            {wanted.map((w) => (
              <div key={w.cfgQuestWantedId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
                <div className="font-bold text-slate-200">{w.name || `Wanted #${w.cfgQuestWantedId}`} <span className="text-slate-500 font-mono">Q{w.quality}</span></div>
                <p className="text-[11px] text-slate-400 font-mono mt-1 line-clamp-2">{w.desc}</p>
              </div>
            ))}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[520px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Wanted reward keys ({questWantedReward?.length || 0})</h3>
            {(questWantedReward || []).map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Q{r.quality} ×{r.minCount}-{r.maxCount} · keys {r.keyRatio}</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-4 mb-2">Loop tiers ({questLoop?.length || 0})</h3>
            {(questLoop || []).map((l, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Loop {l.loop}: {(l.items || []).map((id, j) => `${itemName(id)}×${(l.itemAmounts || [])[j]}`).join(', ')}</div>)}
          </div>
        </div>
      )}
      {tab === 'waves' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[520px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Wanted waves by target</h3>
            {(questWanted || []).filter((w) => (w.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 40).map((w) => {
              const waves = (questWantedArmy || []).filter((a) => a.cfgQuestWantedId === w.cfgQuestWantedId);
              return (
                <div key={w.cfgQuestWantedId} className="border-b border-[#1f2e46]/40 py-1.5">
                  <div className="text-slate-200 font-bold">{w.name} <span className="text-slate-500">Q{w.quality} · {waves.length} waves</span></div>
                  <div className="text-slate-500">{waves.slice(0, 8).map((a) => `army #${a.cfgArmyId}×${a.completeValue}`).join(' · ')}{waves.length > 8 ? ` · +${waves.length - 8} more` : ''}</div>
                </div>
              );
            })}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[520px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Enemy scaling bands ({questWantedArmyEnhance?.length || 0})</h3>
            {(questWantedArmyEnhance || []).map((e) => <div key={e.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Lv {e.minLevel}-{e.maxLevel}: ×{JSON.stringify(e.enhanceRatios)?.slice(0, 60)}</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-4 mb-2">Main quest chain ({quests?.length || 0})</h3>
            {(quests || []).filter((x) => String(x.cfgQuestId || '').includes(q)).slice(0, 30).map((x) => <div key={x.cfgQuestId} className="border-b border-[#1f2e46]/40 py-1 text-slate-500">#{x.cfgQuestId} T{x.type} → raid #{x.openRaidId || '—'}</div>)}
          </div>
        </div>
      )}
      {tab === 'calendar' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Monthly check-in ({checkIns?.length || 0})</h3>
            <div className="grid grid-cols-2 gap-1 max-h-[380px] overflow-y-auto">
              {(checkIns || []).map((c) => <div key={c.idx} className="p-1.5 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between"><span className="text-slate-400">Day {c.idx}</span><span className="text-sao-blue">{itemName(c.cfgItemId)}×{c.amount}</span></div>)}
            </div>
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Welfare steps ({welfares?.length || 0}) · 7-day ({sevenDays?.length || 0})</h3>
            {(welfares || []).slice(0, 60).map((w) => <div key={w.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">T{w.type} step {w.step}: {(w.items || []).map((id, i) => `${itemName(id)}×${(w.itemAmounts || [])[i]}`).join(', ')}</div>)}
          </div>
        </div>
      )}
      {tab === 'chests' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(chests || []).filter((c) => String(c.cfgChestId).includes(q)).slice(0, 150).map((c) => (
            <div key={c.cfgChestId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="text-slate-300 font-bold">Chest #{c.cfgChestId} · type {c.type}</div>
              <div className="text-slate-500">{(c.items || []).slice(0, 5).map((id, i) => `${itemName(id)}×${(c.itemAmounts || [])[i]}`).join(' · ')}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'prov' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(itemProvs || []).filter((p) => (p.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 150).map((p) => (
            <div key={p.provId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between gap-2">
              <span className="text-slate-300">{p.name}</span><span className="text-slate-500">{p.provType}:{String(p.provValue).slice(0, 24)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
