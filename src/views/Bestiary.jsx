import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, Pager, SectionTitle, usePagination } from '../components/DataSection';

export default function Bestiary() {
  const { armies, armyFormations, enemyTemplates, raidArmies, enemies, npcs, heroes, items, raids, chapters, bosses, questWanted, questWantedArmy } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('armies');
  const [selectedArmy, setSelectedArmy] = useState(null);

  const rows = useMemo(() => (armies || []).filter((a) =>
    (a.name || '').toLowerCase().includes(q.toLowerCase()) || String(a.cfgArmyId).includes(q)).slice(0, 600), [armies, q]);
  const pg = usePagination(rows, 60);

  const chapterName = useMemo(() => {
    const m = {};
    (chapters || []).forEach((c) => { m[c.cfgChapterId] = c.name; });
    return (id) => m[id] || `Chapter #${id}`;
  }, [chapters]);

  const links = useMemo(() => {
    if (!selectedArmy) return null;
    const id = selectedArmy.cfgArmyId;
    return {
      raids: (raids || []).filter((r) => r.cfgArmyId === id).slice(0, 20),
      bosses: (bosses || []).filter((b) => b.cfgArmyId === id),
      wanted: (questWantedArmy || []).filter((w) => w.cfgArmyId === id).slice(0, 20),
      heroes: (heroes || []).filter((h) => h.figure === selectedArmy.figure || h.cfgArmyId === id).slice(0, 12),
      foes: (enemies || []).filter((e) => e.figure === selectedArmy.figure).slice(0, 12),
      raidVariants: (raidArmies || []).filter((r) => r.cfgArmyId === id).slice(0, 24),
      templates: (enemyTemplates || []).filter((t) => t.figure === selectedArmy.figure || t.name === selectedArmy.name).slice(0, 12),
    };
  }, [selectedArmy, raids, bosses, questWantedArmy, heroes, enemies, raidArmies, enemyTemplates]);

  const templates = useMemo(() => (enemyTemplates || []).filter((t) =>
    (t.name || '').toLowerCase().includes(q.toLowerCase()) || String(t.cfgEnemyTemplateId || t.templateId).includes(q)).slice(0, 150), [enemyTemplates, q]);

  const wantedName = useMemo(() => {
    const m = {};
    (questWanted || []).forEach((w) => { m[w.cfgQuestWantedId] = w.name; });
    return (id) => m[id] || `Wanted #${id}`;
  }, [questWanted]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Bestiary" title="Armies, Foes & Dungeon Links" desc={`Every combat unit (${armies?.length || 0} armies, ${raidArmies?.length || 0} raid variants, ${enemyTemplates?.length || 0} templates, ${armyFormations?.length || 0} formations) joined to the raids, floor bosses and wanted waves that spawn it. Pick a unit to trace where to farm or fight it.`} />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Bestiary tables">
        {[['armies', `Armies (${armies?.length || 0})`], ['foes', `Enemies (${enemies?.length || 0})`], ['templates', `Templates (${enemyTemplates?.length || 0})`], ['formations', `Formations (${armyFormations?.length || 0})`], ['npcs', `NPCs (${npcs?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Search name or army id…" right={tab === 'armies' ? <Pager {...pg} onPage={pg.setPage} /> : <span>{tab === 'foes' ? enemies?.length : tab === 'templates' ? enemyTemplates?.length : tab === 'formations' ? armyFormations?.length : npcs?.length} records · {raidArmies?.length || 0} raid variants</span>} />

      {tab === 'armies' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1 content-start">
            {pg.slice.map((a) => (
              <div key={a.cfgArmyId} onClick={() => setSelectedArmy(a)}
                className={`p-2.5 border rounded text-[11px] font-mono cursor-pointer ${selectedArmy?.cfgArmyId === a.cfgArmyId ? 'border-sao-blue bg-sao-blue/5' : 'bg-[#0c1322] border-[#1f2e46] hover:border-sao-blue/40'}`}>
                <div className="flex justify-between text-slate-300"><span className="font-bold truncate">{a.name || `Army #${a.cfgArmyId}`}</span><span className="text-slate-500">Lv {a.level}</span></div>
                <div className="text-slate-500 text-[10px]">army #{a.cfgArmyId} · fig {a.figure}</div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-5">
            {!selectedArmy || !links ? (
              <div className="p-8 border border-dashed border-[#1f2e46] rounded text-center text-xs text-slate-500 font-mono">Select a unit to trace its spawns.</div>
            ) : (
              <div className="p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono space-y-3 max-h-[560px] overflow-y-auto">
                <div><span className="font-bold text-slate-200 text-sm">{selectedArmy.name}</span>
                  <p className="text-slate-500 text-[10px]">army #{selectedArmy.cfgArmyId} · Lv {selectedArmy.level} · figure {selectedArmy.figure}</p></div>
                <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Raids ({links.raids.length})</h4>
                  {links.raids.map((r) => <div key={r.cfgRaidId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Raid #{r.cfgRaidId} · {chapterName(r.cfgChapterId)} · ⚡{r.stamina}</div>)}
                  {links.raids.length === 0 && <p className="text-slate-600">No raid spawns.</p>}
                  <Link to={`/chapters?q=${selectedArmy.cfgArmyId}`} className="text-sao-blue text-[10px] hover:underline">Open in Chapters & Raids →</Link></div>
                <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Floor bosses ({links.bosses.length})</h4>
                  {links.bosses.map((b) => <div key={b.cfgBossId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Floor {b.floor} · {b.maxHp?.toLocaleString()} HP · {b.cp?.toLocaleString()} CP</div>)}
                  {links.bosses.length === 0 && <p className="text-slate-600">No boss spawns.</p>}</div>
                <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Wanted waves ({links.wanted.length})</h4>
                  {links.wanted.map((w) => <div key={w.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">{wantedName(w.cfgQuestWantedId)} ×{w.completeValue}</div>)}
                  {links.wanted.length === 0 && <p className="text-slate-600">No wanted waves.</p>}</div>
                {(links.heroes.length > 0 || links.foes.length > 0) && (
                  <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Same figure</h4>
                    <p className="text-slate-400">Heroes: {links.heroes.map((h) => h.name).join(', ') || '—'}</p>
                    <p className="text-slate-400">Foes: {links.foes.map((e) => e.name).join(', ') || '—'}</p></div>
                )}
                <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Raid variants ({links.raidVariants.length})</h4>
                  {links.raidVariants.map((r, i) => <span key={i} className="inline-block mr-1.5 mb-1 text-slate-400 border border-[#1f2e46]/60 rounded px-1.5 py-0.5">Lv {r.level} · fig {r.figure}</span>)}
                  {links.raidVariants.length === 0 && <p className="text-slate-600">No raid-scaled variants.</p>}</div>
                {links.templates.length > 0 && (
                  <div><h4 className="text-[10px] uppercase text-slate-500 font-bold">Enemy templates ({links.templates.length})</h4>
                    {links.templates.map((t) => <p key={t.cfgEnemyTemplateId ?? t.templateId} className="text-slate-400">#{t.cfgEnemyTemplateId ?? t.templateId} {t.name} · job {t.job} · elem {t.elemType}</p>)}</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
      {tab === 'foes' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(enemies || []).filter((e) => (e.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 150).map((e) => (
            <div key={e.cfgEnemyId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between">
              <span className="text-slate-300">{e.name}</span><span className="text-slate-500">T{e.type} · fig {e.figure}</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'templates' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {templates.map((t) => (
            <div key={t.cfgEnemyTemplateId ?? t.templateId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="flex justify-between text-slate-300"><span className="font-bold truncate">{t.name}</span><span className="text-slate-500">#{t.cfgEnemyTemplateId ?? t.templateId}</span></div>
              <div className="text-slate-500 text-[10px]">job {t.job} · elem {t.elemType} · fig {t.figure}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'formations' && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(armyFormations || []).slice(0, 120).map((f) => (
            <div key={f.cfgArmyFormationId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-center">
              <div className="text-[10px] font-mono text-slate-500 mb-1">#{f.cfgArmyFormationId}</div>
              <div className="grid grid-cols-3 gap-0.5 w-fit mx-auto" aria-hidden="true">
                {(f.pattern || []).slice(0, 9).map((cell, i) => (
                  <span key={i} className={`w-4 h-4 rounded-sm border ${cell ? 'bg-sao-blue/60 border-sao-blue' : 'bg-[#060914] border-[#1f2e46]/60'}`} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'npcs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(npcs || []).filter((n) => (n.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 120).map((n) => (
            <div key={n.cfgNpcId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="font-bold text-slate-200">{n.name} <span className="text-slate-500 font-mono font-normal">{n.title}</span></div>
              <p className="text-[10px] font-mono text-slate-500 mt-1">Lv {n.level} · T{n.type} · #{n.cfgNpcId}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
