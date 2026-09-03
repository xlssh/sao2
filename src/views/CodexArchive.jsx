import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';

export default function CodexArchive() {
  const { functions, guides, guideBooks, notices, enemies, npcs, scenes, dramas, adventureBuffs, dataMax, recommends, names, heroJobs } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('functions');

  const fnRows = useMemo(() => (functions || []).filter((f) =>
    (f.name || '').toLowerCase().includes(q.toLowerCase()) || String(f.functionType).includes(q)).sort((a, b) => a.level - b.level), [functions, q]);
  const enemyRows = useMemo(() => (enemies || []).filter((e) =>
    (e.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 150), [enemies, q]);
  const npcRows = useMemo(() => (npcs || []).filter((n) =>
    (n.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 100), [npcs, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Reference" title="Codex Archive" desc="System unlock levels, guides, bestiary (enemies/NPCs), scenes, adventure buffs and data caps. Text-only, spoiler-safe." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Codex tables">
        {[['functions', `Unlocks (${functions?.length || 0})`], ['bestiary', `Enemies (${enemies?.length || 0})`], ['npcs', `NPCs (${npcs?.length || 0})`], ['world', `Scenes/Drama (${(scenes?.length || 0) + (dramas?.length || 0)})`], ['system', 'Guides & Caps']].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter current tab…" right={<span>{guides?.length || 0} guides · {notices?.length || 0} notices</span>} />

      {tab === 'functions' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {fnRows.map((f) => (
            <div key={f.functionType} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px]">
              <div className="flex justify-between"><span className="font-bold text-slate-200">{f.name}</span><span className="font-mono text-sao-blue">Lv {f.level}</span></div>
              <p className="text-slate-500 font-mono mt-0.5 line-clamp-2">{f.detail || f.desc}</p>
            </div>
          ))}
        </div>
      )}
      {tab === 'bestiary' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {enemyRows.map((e) => (
            <div key={e.cfgEnemyId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between">
              <span className="text-slate-300">{e.name || `Enemy #${e.cfgEnemyId}`}</span><span className="text-slate-500">T{e.type}</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'npcs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {npcRows.map((n) => (
            <div key={n.cfgNpcId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="font-bold text-slate-200">{n.name} <span className="text-slate-500 font-mono font-normal">{n.title}</span></div>
              <p className="text-[10px] font-mono text-slate-500 mt-1">Lv {n.level} · T{n.type} · #{n.cfgNpcId}</p>
            </div>
          ))}
        </div>
      )}
      {tab === 'world' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Scenes ({scenes?.length || 0})</h3>
            {(scenes || []).filter((s) => String(s.cfgSceneId).includes(q)).slice(0, 60).map((s) => <div key={s.cfgSceneId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">#{s.cfgSceneId} T{s.type} · {s.background} ♪{s.backgroundMusic}</div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Story scripts ({dramas?.length || 0} — titles only, no spoilers)</h3>
            {(dramas || []).filter((d) => (d.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 60).map((d) => <div key={d.cfgDramaId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">#{d.cfgDramaId} {d.name} <span className="text-slate-600">T{d.type}</span></div>)}
          </div>
        </div>
      )}
      {tab === 'system' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Guides ({guides?.length || 0}) · Books ({guideBooks?.length || 0})</h3>
            {(guides || []).slice(0, 40).map((g) => <div key={g.guideId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">#{g.guideId}.{g.idx}: {String(g.tip).slice(0, 90)}</div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-4 mb-2">Jobs ({heroJobs?.length || 0})</h3>
            {(heroJobs || []).map((j) => <div key={j.job} className="text-slate-400">Job {j.job}: ⚡{j.initEnergy}/{j.roundEnergy} — {String(j.desc).slice(0, 80)}</div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[480px] overflow-y-auto">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Caps ({dataMax?.length || 0}) · Buffs ({adventureBuffs?.length || 0}) · Names ({names?.length || 0})</h3>
            {(dataMax || []).map((d, i) => <div key={i} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">T{d.dataType}: max {d.maxValue} <span className="text-slate-600">{d.desc}</span></div>)}
            {(adventureBuffs || []).filter((b) => (b.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 30).map((b) => <div key={b.cfgAdventureBuffId} className="border-b border-[#1f2e46]/40 py-1"><span className="text-slate-300">{b.name}</span> <span className="text-slate-500">{b.effectDesc || b.desc}</span></div>)}
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-3 mb-1">Recommends ({recommends?.length || 0})</h3>
            {(recommends || []).slice(0, 12).map((r) => <div key={r.recordId} className="text-slate-500">Job {r.job} pos {r.pos}: {String(r.feature).slice(0, 60)}</div>)}
          </div>
        </div>
      )}
    </div>
  );
}
