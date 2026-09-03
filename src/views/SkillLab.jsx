import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, Pager, SectionTitle, usePagination } from '../components/DataSection';
import { formatNum, sumCosts, skillValueAtLevel } from '../lib/calc';

const ELEMS = { 1: 'Earth', 2: 'Water', 3: 'Fire', 4: 'Wind' };

export default function SkillLab() {
  const { skillLevels, skillBuffs, skillActiveBuffs, skillBondLevels, skillPassiveAttr, skillPassiveEffect, skillPassiveItem, talents, heroes, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('levels');
  // 1→max calculator state
  const [calcElem, setCalcElem] = useState(3);
  const [calcRank, setCalcRank] = useState(4);
  const [calcFrom, setCalcFrom] = useState(1);
  const [calcTo, setCalcTo] = useState(5);
  const [passiveId, setPassiveId] = useState('');

  const levels = useMemo(() => (skillLevels || []).filter((r) =>
    `${r.elemType} ${r.rank} lv${r.skillLevel}`.toLowerCase().includes(q.toLowerCase())).slice(0, 800), [skillLevels, q]);
  const pg = usePagination(levels, 60);

  const buffs = useMemo(() => (skillBuffs || []).filter((b) => (b.name || '').toLowerCase().includes(q.toLowerCase())), [skillBuffs, q]);
  const bonds = useMemo(() => (skillBondLevels || []).filter((b) => String(b.idx || '').includes(q) || String(b.leader || '').includes(q)).slice(0, 200), [skillBondLevels, q]);

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => (id === 0 ? '—' : m[id] || `#${id}`);
  }, [items]);

  const calcTotals = useMemo(() => {
    const rows = (skillLevels || []).filter((r) => r.elemType === calcElem && r.rank === calcRank);
    return sumCosts(rows, { from: calcFrom, to: calcTo - 1 });
  }, [skillLevels, calcElem, calcRank, calcFrom, calcTo]);

  const passiveDetail = useMemo(() => {
    if (!passiveId) return null;
    const pid = Number(passiveId);
    const item = (skillPassiveItem || []).find((p) => p.cfgSkillPassiveItemId === pid);
    if (!item) return null;
    return {
      item,
      attrs: (skillPassiveAttr || []).filter((a) => a.cfgSkillPassiveItemId === pid),
      effects: (skillPassiveEffect || []).filter((e) => e.cfgSkillPassiveItemId === pid),
      buffLinks: (skillActiveBuffs || []).filter((b) => (b.passiveItems || []).includes(pid) || b.cfgSkillPassiveItemId === pid),
    };
  }, [passiveId, skillPassiveItem, skillPassiveAttr, skillPassiveEffect, skillActiveBuffs]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Combat math" title="Skill & Talent Lab" desc="Skill upgrade costs, buff templates, bond levels, passive relics and talents. Values are raw datamined numbers." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Skill tables">
        {[['levels', `Upgrade costs (${skillLevels?.length || 0})`], ['calc', '🧮 1→Max calc'], ['buffs', `Buffs (${skillBuffs?.length || 0})`], ['bond', `Bonds (${skillBondLevels?.length || 0})`], ['passive', `Passive relics (${skillPassiveItem?.length || 0})`], ['talents', `Talents (${talents?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter current tab…" right={tab === 'levels' ? <Pager {...pg} onPage={pg.setPage} /> : <span>{tab === 'buffs' ? buffs.length : bonds.length} matches</span>} />

      {tab === 'levels' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {pg.slice.map((r) => (
            <div key={r.recordId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between gap-2">
              <span className="text-slate-300">Elem {r.elemType} · R{r.rank} · Lv{r.skillLevel}</span>
              <span className="text-slate-500 text-right">{(r.items || []).map((id, i) => `${itemName(id)}×${formatNum((r.itemAmounts || [])[i])}`).join(' · ')}</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'calc' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-3 text-xs font-mono">
            <div className="grid grid-cols-2 gap-2">
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">Element</span>
                <select value={calcElem} onChange={(e) => setCalcElem(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200">
                  {Object.entries(ELEMS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">Rarity</span>
                <select value={calcRank} onChange={(e) => setCalcRank(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200">
                  <option value={2}>R (★★)</option><option value={3}>SR (★★★)</option><option value={4}>SSR (★★★★)</option>
                </select></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">From Lv</span>
                <input type="number" min={1} value={calcFrom} onChange={(e) => setCalcFrom(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
              <label className="block"><span className="text-slate-500 text-[10px] uppercase">To Lv</span>
                <input type="number" min={1} value={calcTo} onChange={(e) => setCalcTo(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
            </div>
            <p className="text-slate-500 text-[11px]">Skill cap is Lv 10 (client GameConfig maxSkill). Sums every ladder row in [from, to).</p>
          </div>
          <div className="p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono">
            <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Total {ELEMS[calcElem]} · R{calcRank} · Lv {calcFrom}→{calcTo}</h3>
            {calcTo <= calcFrom ? <p className="text-sao-red">Target must exceed current level.</p>
              : calcTotals.length === 0 ? <p className="text-slate-500">No ladder rows in this range.</p>
              : calcTotals.map((t) => <div key={t.id} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span className="text-slate-300">{itemName(t.id)}</span><span className="text-sao-blue font-bold">×{formatNum(t.amount)}</span></div>)}
          </div>
        </div>
      )}
      {tab === 'buffs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {buffs.slice(0, 120).map((b) => (
            <div key={b.cfgSkillBuffId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="flex justify-between"><span className="font-bold text-slate-200">{b.name || `Buff #${b.cfgSkillBuffId}`}</span><span className="font-mono text-[10px] text-slate-500">#{b.cfgSkillBuffId}</span></div>
              <p className="text-[11px] text-slate-400 font-mono mt-1 line-clamp-2">{b.desc || '—'}</p>
              <p className="text-[10px] font-mono text-sao-blue mt-1">fx {b.effectType} = {b.effectValue} · links: {(skillActiveBuffs || []).filter((x) => x.cfgSkillBuffId === b.cfgSkillBuffId).length}</p>
            </div>
          ))}
        </div>
      )}
      {tab === 'bond' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {bonds.map((b) => (
            <div key={b.recordId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between">
              <span className="text-slate-300">Bond idx {b.idx} · Lv {b.level} · R{b.rank}</span>
              <span className="text-slate-500">{(b.costItems || []).map((id, i) => `${itemName(id)}×${formatNum((b.costItemAmounts || [])[i])}`).join(' · ')}</span>
            </div>
          ))}
        </div>
      )}
      {tab === 'passive' && (
        <div className="space-y-3">
          <div className="p-3 bg-[#0c1322]/60 border border-sao-blue/30 rounded-lg flex flex-col sm:flex-row gap-2 sm:items-center text-xs font-mono">
            <label htmlFor="passive-decode" className="text-slate-300 font-bold whitespace-nowrap">Decode relic math:</label>
            <select id="passive-decode" value={passiveId} onChange={(e) => setPassiveId(e.target.value)} className="flex-1 bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200">
              <option value="">— pick a passive relic —</option>
              {(skillPassiveItem || []).filter((p) => (p.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 200).map((p) => (
                <option key={p.cfgSkillPassiveItemId} value={p.cfgSkillPassiveItemId}>#{p.cfgSkillPassiveItemId} {p.name}</option>
              ))}
            </select>
          </div>
          {passiveDetail && (
            <div className="p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono space-y-3">
              <div><span className="font-bold text-slate-200">{passiveDetail.item.name}</span>
                <p className="text-slate-400 mt-1">{passiveDetail.item.desc}</p></div>
              <div>
                <h4 className="text-[10px] uppercase text-slate-500 font-bold mb-1">Stat scaling ({passiveDetail.attrs.length}) — value at Lv 1 / Lv 10</h4>
                {passiveDetail.attrs.length === 0 && <p className="text-slate-600">No attr rows.</p>}
                {passiveDetail.attrs.map((a) => (
                  <div key={a.recordId} className="flex justify-between border-b border-[#1f2e46]/40 py-1">
                    <span className="text-slate-400">attr {a.attrType} · cat {a.category}</span>
                    <span className="text-sao-blue">{skillValueAtLevel(a.param, a.levelParam, 1)} → {skillValueAtLevel(a.param, a.levelParam, 10)}</span>
                  </div>
                ))}
              </div>
              <div>
                <h4 className="text-[10px] uppercase text-slate-500 font-bold mb-1">Proc effects ({passiveDetail.effects.length})</h4>
                {passiveDetail.effects.slice(0, 25).map((e) => (
                  <div key={e.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">
                    fx {e.effectType} · tgt {e.targetType}×{e.targetNumber} · val {e.effectValue1}/{e.effectValue2} · p {e.param}+{e.levelParam}/lv · buff #{e.effectBuffId || '—'}
                  </div>
                ))}
                {passiveDetail.effects.length > 25 && <p className="text-slate-600">…{passiveDetail.effects.length - 25} more rows</p>}
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[420px] overflow-y-auto pr-1">
            {(skillPassiveItem || []).filter((p) => (p.name || '').toLowerCase().includes(q.toLowerCase())).slice(0, 120).map((p) => (
              <div key={p.cfgSkillPassiveItemId} onClick={() => setPassiveId(String(p.cfgSkillPassiveItemId))}
                className={`p-3 bg-[#0c1322] border rounded text-xs cursor-pointer ${String(passiveId) === String(p.cfgSkillPassiveItemId) ? 'border-sao-blue' : 'border-[#1f2e46] hover:border-sao-blue/40'}`}>
                <div className="font-bold text-slate-200">{p.name} <span className="text-slate-500 font-mono font-normal">#{p.cfgSkillPassiveItemId}</span></div>
                <p className="text-[11px] text-slate-400 font-mono mt-1 line-clamp-2">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 'talents' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {(talents || []).map((t) => (
            <div key={t.cfgTalentId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs">
              <div className="font-bold text-sao-green">{t.name}</div>
              <p className="text-[11px] text-slate-400 font-mono mt-1">{t.desc}</p>
              <p className="text-[10px] font-mono text-slate-500 mt-1">attr {t.attrType} base {t.baseAttrValue}</p>
            </div>
          ))}
          <div className="p-3 border border-dashed border-[#1f2e46] rounded text-[11px] font-mono text-slate-500">Roster reference: {heroes?.length || 0} heroes loaded for cross-checks.</div>
        </div>
      )}
    </div>
  );
}
