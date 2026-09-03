import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum } from '../lib/calc';

function RewardList({ items, amounts, itemName }) {
  if (!items) return <span className="text-slate-600">—</span>;
  return <span>{items.map((id, i) => `${itemName(id)}×${formatNum(amounts?.[i])}`).join(' · ')}</span>;
}

export default function ArenaColiseum() {
  const { arenaRewards, coliseums, coliseumRanks, coliseumGuilds, coliseumGuildRanks, guildWarBuffs, guildWarRanks, worldBossRanks, fairPvpHeroes, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('arena');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  const bossRows = useMemo(() => (worldBossRanks || []).filter((r) => String(r.floor || '').includes(q)).slice(0, 120), [worldBossRanks, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Competitive" title="Arena, Coliseum & World Boss" desc="Rank reward ladders, coliseum tiers, guild-war buffs and world-boss damage brackets." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="PvP tables">
        {[['arena', `Arena (${arenaRewards?.length || 0})`], ['coliseum', 'Coliseum'], ['guildwar', 'Guild War'], ['worldboss', `World Boss (${worldBossRanks?.length || 0})`], ['fairpvp', `Fair PvP (${fairPvpHeroes?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter (floor, rank)…" right={<span>{tab} loaded</span>} />

      {tab === 'arena' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(arenaRewards || []).map((r) => (
            <div key={r.recordId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="text-slate-300 font-bold">Type {r.type} · Ranks {JSON.stringify(r.rankRange)}</div>
              <div className="text-slate-500 mt-0.5"><RewardList items={r.items} amounts={r.itemAmounts} itemName={itemName} /></div>
            </div>
          ))}
        </div>
      )}
      {tab === 'coliseum' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Tiers ({coliseums?.length || 0})</h3>
            {(coliseums || []).map((c, i) => <div key={i} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span>{c.name || `Rank ${c.rank}`} · {c.minScore}-{c.maxScore}</span><span className="text-slate-500"><RewardList items={c.items} amounts={c.itemAmounts} itemName={itemName} /></span></div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Season ranks ({coliseumRanks?.length || 0}) · Guild ({coliseumGuilds?.length || 0}) · Guild ranks ({coliseumGuildRanks?.length || 0})</h3>
            {(coliseumRanks || []).slice(0, 25).map((c, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Rank {c.rank}: <RewardList items={c.items} amounts={c.itemAmounts} itemName={itemName} /></div>)}
          </div>
        </div>
      )}
      {tab === 'guildwar' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">War buffs ({guildWarBuffs?.length || 0})</h3>
            {(guildWarBuffs || []).map((b) => <div key={b.recordId} className="border-b border-[#1f2e46]/40 py-1"><div className="text-slate-300 font-bold">{b.name} <span className="text-slate-500">Lv{b.level}</span></div><div className="text-slate-500">{b.desc}</div></div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">War ranks ({guildWarRanks?.length || 0})</h3>
            {(guildWarRanks || []).map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">WarRank {r.warRank} · {r.minRank}-{r.maxRank}: <RewardList items={r.items} amounts={r.itemAmounts} itemName={itemName} /></div>)}
          </div>
        </div>
      )}
      {tab === 'worldboss' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {bossRows.map((r) => (
            <div key={r.recordId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between gap-2">
              <span className="text-slate-300">Floor {r.floor} · #{r.minRank}-{r.maxRank}</span>
              <span className="text-slate-500 text-right"><RewardList items={r.items} amounts={r.itemAmounts} itemName={itemName} /></span>
            </div>
          ))}
        </div>
      )}
      {tab === 'fairpvp' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(fairPvpHeroes || []).filter((h) => String(h.cfgHeroId).includes(q)).slice(0, 120).map((h) => (
            <div key={h.cfgActivityFairPvpHeroId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="text-slate-300 font-bold">Hero #{h.cfgHeroId} · R{h.rank}</div>
              <div className="text-slate-500">skills {JSON.stringify(h.skills)?.slice(0, 40)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
