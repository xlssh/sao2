import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, Pager, SectionTitle, usePagination } from '../components/DataSection';
import { formatNum } from '../lib/calc';

export default function ChapterRaid() {
  const { chapters, chapterRewards, raids, challenges, conquests, cruises, cruiseBuffs } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('chapters');

  const ch = useMemo(() => (chapters || []).filter((c) => (c.name || '').toLowerCase().includes(q.toLowerCase())), [chapters, q]);
  const chPg = usePagination(ch, 48);
  const rewardByChapter = useMemo(() => {
    const m = {};
    (chapterRewards || []).forEach((r) => { (m[r.cfgChapterId] = m[r.cfgChapterId] || []).push(r); });
    return m;
  }, [chapterRewards]);

  const raidRows = useMemo(() => (raids || []).filter((r) => String(r.cfgRaidId).includes(q) || String(r.cfgChapterId || '').includes(q)).slice(0, 400), [raids, q]);
  const raidPg = usePagination(raidRows, 48);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="PvE atlas" title="Chapters, Raids & Expeditions" desc="Story chapters with star rewards, raid stages, swordsman challenges, conquests and cruise supply lines." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="PvE tables">
        {[['chapters', `Chapters (${chapters?.length || 0})`], ['raids', `Raids (${raids?.length || 0})`], ['challenge', `Challenge (${challenges?.length || 0})`], ['exped', `Conquest/Cruise (${(conquests?.length || 0) + (cruises?.length || 0)})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter current tab…" right={tab === 'chapters' ? <Pager {...chPg} onPage={chPg.setPage} /> : tab === 'raids' ? <Pager {...raidPg} onPage={raidPg.setPage} /> : null} />

      {tab === 'chapters' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {chPg.slice.map((c) => (
            <div key={c.cfgChapterId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="flex justify-between"><span className="font-bold text-slate-200">{c.name || `Chapter #${c.cfgChapterId}`}</span><span className="font-mono text-[10px] text-slate-500">Lv {c.requireLevel || 0}</span></div>
              <p className="text-[11px] text-slate-400 font-mono mt-1 line-clamp-2">{c.desc}</p>
              <p className="text-[10px] font-mono text-sao-green mt-1">{(rewardByChapter[c.cfgChapterId] || []).length} star-reward tiers</p>
            </div>
          ))}
        </div>
      )}
      {tab === 'raids' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {raidPg.slice.map((r) => (
            <div key={r.cfgRaidId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between">
              <span className="text-slate-300">Raid #{r.cfgRaidId} · Ch {r.cfgChapterId}</span>
              <span className="text-slate-500">⭐{r.limitStar} · ×{r.maxCount}/day</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'challenge' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(challenges || []).filter((c) => String(c.idx || '').includes(q)).map((c) => (
            <div key={c.recordId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="flex justify-between text-slate-300"><span className="font-bold">Subject {c.subject} · Stage {c.idx}</span><span>CP {formatNum(c.cp)} · Lv {c.minLevel}</span></div>
              <div className="text-slate-500 mt-1">Stamina {c.stamina} · Army #{c.cfgArmyId}</div>
            </div>
          ))}
          {(conquests || []).length > 0 && <p className="text-[10px] font-mono text-slate-500 md:col-span-2">{conquests.length} conquest stages share this format — see Expeditions tab.</p>}
        </div>
      )}
      {tab === 'exped' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Conquest ({conquests?.length || 0})</h3>
            {(conquests || []).slice(0, 60).map((c) => <div key={c.recordId} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span>#{c.idx} diff {c.difficulty}</span><span className="text-slate-500">Lv {c.minLevel} · {c.stamina}⚡</span></div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Cruise supply ({cruises?.length || 0}) + buffs ({cruiseBuffs?.length || 0})</h3>
            {(cruises || []).map((c, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Node {c.idx} · type {c.type} · items {JSON.stringify(c.items)?.slice(0, 50)}</div>)}
            <div className="mt-2">{(cruiseBuffs || []).slice(0, 12).map((b) => <div key={b.cfgCruiseBuffId} className="text-slate-500">★{b.star} {b.desc || `Buff #${b.cfgCruiseBuffId}`}</div>)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
