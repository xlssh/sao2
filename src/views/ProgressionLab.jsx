import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, Pager, SectionTitle, usePagination } from '../components/DataSection';
import { formatNum } from '../lib/calc';

const JOBS = { 1: 'Swordsman', 2: 'Guardian', 3: 'Rogue', 4: 'Cleric' };

export default function ProgressionLab() {
  const { heroes, heroGrades, heroStars, heroStarPlus, heroStarPlusPoint, heroJobs, heroLevels, heroRanks, heroTrains, heroFriendship, roleRanks, items } = useGameData();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState(params.get('tab') || 'grades');
  const [job, setJob] = useState('all');

  const setTabUrl = (t) => { setTab(t); setParams((p) => { const n = new URLSearchParams(p); n.set('tab', t); return n; }, { replace: true }); };

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `Item #${id}`;
  }, [items]);

  const grades = useMemo(() => (heroGrades || []).filter((r) => {
    const s = `${r.rank} ${r.grade} ${JOBS[r.job] || ''}`.toLowerCase();
    return (job === 'all' || String(r.job) === job) && s.includes(q.toLowerCase());
  }).slice(0, 600), [heroGrades, job, q]);

  const pg = usePagination(grades, 48);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Hero growth" title="Progression Lab" desc="Grade breakthroughs, star-ups, levels, trains and role ranks. Pick a row to see material costs with resolved item names." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Progression tables">
        {[['grades', 'Grades'], ['stars', 'Stars / Plus'], ['points', `Plus points (${heroStarPlusPoint?.length || 0})`], ['levels', 'Levels / EXP'], ['ranks', 'Hero Ranks'], ['friendship', 'Friendship'], ['jobs', 'Jobs']].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTabUrl(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded transition-all ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>

      {tab === 'grades' && (
        <>
          <FilterBar value={q} onChange={setQ} placeholder="Filter grades (rank, job)…" right={<>
            <label htmlFor="jobf">Job</label>
            <select id="jobf" value={job} onChange={(e) => setJob(e.target.value)} className="bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-300">
              <option value="all">All</option><option value="1">Swordsman</option><option value="2">Guardian</option><option value="3">Rogue</option><option value="4">Cleric</option>
            </select>
            <Pager {...pg} onPage={pg.setPage} />
          </>} />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
            {pg.slice.map((r) => (
              <div key={r.recordId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
                <div className="flex justify-between text-slate-300"><span className="font-bold">Rank {r.rank} · Grade {r.grade} · {JOBS[r.job] || `Job ${r.job}`}</span><span className="text-slate-500">#{r.recordId}</span></div>
                <div className="mt-1 text-[11px] text-slate-400">{(r.items || []).map((id, i) => `${itemName(id)} ×${formatNum((r.itemAmounts || [])[i])}`).join(' · ') || 'No material cost'}</div>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === 'stars' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono space-y-2">
            <h3 className="font-bold text-slate-200 uppercase text-[11px]">Star-up fragments ({heroStars?.length || 0})</h3>
            {(heroStars || []).map((s) => <div key={s.star} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span className="text-slate-400">★ {s.star}</span><span className="text-sao-gold font-bold">{formatNum(s.fragmentAmount)} frags</span></div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] pt-3">Star+ sample ({heroStarPlus?.length || 0} rows)</h3>
            {(heroStarPlus || []).slice(0, 12).map((s) => <div key={s.recordId} className="flex justify-between border-b border-[#1f2e46]/40 py-1 text-slate-400"><span>{JOBS[s.job]} +{s.starPlus}</span><span>{(s.costItems || []).map((id, i) => `${itemName(id)}×${(s.costItemAmounts || [])[i]}`).join(', ')}</span></div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono space-y-2">
            <h3 className="font-bold text-slate-200 uppercase text-[11px]">Train bands ({heroTrains?.length || 0})</h3>
            {(heroTrains || []).map((t, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Attr {t.attrType} · train {t.trainType} · base {JSON.stringify(t.baseValues)?.slice(0, 60)}</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] pt-3">Roster size: {heroes?.length || 0} heroes · {roleRanks?.length || 0} role ranks</h3>
          </div>
        </div>
      )}

      {tab === 'points' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
          <p className="text-slate-500 mb-2">Micro-grid: 5 nodes × levels per plus-tier{(job !== 'all') ? ` · filtered to ${JOBS[job]}` : ''}. Costs resolve below.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[480px] overflow-y-auto">
            {(heroStarPlusPoint || []).filter((r) => (job === 'all' || String(r.job) === job) && `${r.starPlus} ${r.idx}`.includes(q)).slice(0, 120).map((r) => (
              <div key={r.recordId} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between gap-2">
                <span className="text-slate-300">{JOBS[r.job]} +{r.starPlus} · node {r.idx} Lv{r.level}</span>
                <span className="text-slate-500 text-right">attr {r.attrType} +{r.attrValue} · {(r.costItems || []).map((id, i) => `${itemName(id)}×${(r.costItemAmounts || [])[i]}`).join(', ')}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'jobs' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(heroJobs || []).map((j) => (
            <div key={j.job} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
              <div className="font-bold text-slate-200">{JOBS[j.job]}</div>
              <div className="text-slate-400 mt-1">⚡ init {j.initEnergy} · round {j.roundEnergy} · action {j.actionEnergy} · hit {j.onHitEnergy} · kill {j.onKillEnergy}</div>
              <p className="text-slate-500 mt-1">{j.desc}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'levels' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[560px] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {(heroLevels || []).map((l) => <div key={l.level} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between"><span className="text-slate-400">Lv {l.level}</span><span className="text-sao-blue font-bold">{formatNum(l.expNeed)} XP</span></div>)}
          </div>
        </div>
      )}

      {tab === 'ranks' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
          <p className="text-slate-400 mb-2">{roleRanks?.length || 0} role-rank rows · {(heroRanks || []).length} hero-rank rows. Filter via Heroes search.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[480px] overflow-y-auto">
            {(roleRanks || []).slice(0, 60).map((r) => <div key={r.recordId} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between"><span>Hero #{r.cfgHeroId} · rank {r.roleRank}</span><span className="text-sao-green">+{JSON.stringify(r.attrs)?.slice(0, 40)}</span></div>)}
          </div>
        </div>
      )}

      {tab === 'friendship' && (
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(heroFriendship || []).map((f) => <div key={f.level} className="p-2 bg-[#060914] border border-[#1f2e46]/60 rounded text-center"><div className="text-slate-400">Bond Lv {f.level}</div><div className="text-sao-blue font-bold">{formatNum(f.expNeed)} XP</div></div>)}
        </div>
      )}
    </div>
  );
}
