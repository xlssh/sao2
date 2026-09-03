import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { SectionTitle } from '../components/DataSection';
import { formatNum, sumCosts, sumField } from '../lib/calc';

const JOBS = { 1: 'Swordsman', 2: 'Guardian', 3: 'Rogue', 4: 'Cleric' };
const ELEMS = { 1: 'Earth', 2: 'Water', 3: 'Fire', 4: 'Wind' };

export default function MaxOutPlanner() {
  const { heroes, heroGrades, heroStars, heroStarPlus, heroStarPlusPoint, heroLevels, heroRanks, heroTrains, heroFriendship, heroJobs, roleRanks, items } = useGameData();
  const [heroQ, setHeroQ] = useState('');
  const [heroId, setHeroId] = useState(null);
  const [gradeFrom, setGradeFrom] = useState(0);
  const [gradeTo, setGradeTo] = useState(10);
  const [starFrom, setStarFrom] = useState(0);
  const [starTo, setStarTo] = useState(5);
  const [lvlFrom, setLvlFrom] = useState(1);
  const [lvlTo, setLvlTo] = useState(60);

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => (id === 0 ? '—' : m[id] || `#${id}`);
  }, [items]);

  const options = useMemo(() => (heroes || []).filter((h) =>
    h.name && !/test|monster/i.test(h.name) && h.name.toLowerCase().includes(heroQ.toLowerCase())).slice(0, 40), [heroes, heroQ]);
  const hero = useMemo(() => (heroes || []).find((h) => h.cfgHeroId === heroId) || options[0], [heroes, heroId, options]);

  const gradeTotals = useMemo(() => {
    if (!hero) return [];
    const rows = (heroGrades || []).filter((r) => r.rank === hero.rank && r.elemType === hero.elemType);
    return sumCosts(rows, { from: gradeFrom, to: gradeTo - 1 });
  }, [heroGrades, hero, gradeFrom, gradeTo]);

  const starFrags = useMemo(() => sumField(heroStars, 'fragmentAmount', (r) => r.star > starFrom && r.star <= starTo), [heroStars, starFrom, starTo]);
  const expNeed = useMemo(() => sumField(heroLevels, 'expNeed', (r) => r.level >= lvlFrom && r.level < lvlTo), [heroLevels, lvlFrom, lvlTo]);

  const plusRows = useMemo(() => hero ? (heroStarPlus || []).filter((r) => r.job === hero.job && r.rank === hero.rank).slice(0, 14) : [], [heroStarPlus, hero]);
  const pointRows = useMemo(() => hero ? (heroStarPlusPoint || []).filter((r) => r.job === hero.job).slice(0, 10) : [], [heroStarPlusPoint, hero]);
  const rankRows = useMemo(() => hero ? (heroRanks || []).filter((r) => r.cfgHeroId === hero.cfgHeroId) : [], [heroRanks, hero]);
  const roleRows = useMemo(() => hero ? (roleRanks || []).filter((r) => r.cfgHeroId === hero.cfgHeroId).slice(0, 12) : [], [roleRanks, hero]);
  const jobInfo = useMemo(() => hero ? (heroJobs || []).find((j) => j.job === hero.job) : null, [heroJobs, hero]);
  const bondTotal = useMemo(() => sumField(heroFriendship, 'expNeed', () => true), [heroFriendship]);

  const num = (v, dflt) => { const n = Number(v); return Number.isFinite(n) ? n : dflt; };

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Hero growth" title="Max-Out Planner" desc="One hero, every ladder: grades, stars, levels, plus-tables and rank awakenings summed into a single shopping list. Skill costs live in the Skill Lab." />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-3 text-xs font-mono">
          <label className="block"><span className="text-slate-500 text-[10px] uppercase">Hero</span>
            <input value={heroQ} onChange={(e) => { setHeroQ(e.target.value); setHeroId(null); }} placeholder="Type to filter roster…" className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
          <div className="grid grid-cols-2 gap-1 max-h-44 overflow-y-auto">
            {options.map((h) => (
              <button key={h.cfgHeroId} onClick={() => setHeroId(h.cfgHeroId)}
                className={`px-2 py-1 border rounded text-left truncate ${hero?.cfgHeroId === h.cfgHeroId ? 'border-sao-blue text-sao-blue' : 'border-[#1f2e46] text-slate-300 hover:border-sao-blue/40'}`}>{h.name}</button>
            ))}
          </div>
          {hero && <p className="text-slate-400">R{hero.rank} · {ELEMS[hero.elemType]} · {JOBS[hero.job]} · frag #{hero.fragmentId} (craft {hero.composite} / salv {hero.decompose})</p>}
          <div className="grid grid-cols-3 gap-2">
            {[['Grade', gradeFrom, setGradeFrom, gradeTo, setGradeTo], ['Star', starFrom, setStarFrom, starTo, setStarTo], ['Level', lvlFrom, setLvlFrom, lvlTo, setLvlTo]].map(([label, f, sf, t, st]) => (
              <div key={label} className="space-y-1">
                <span className="text-slate-500 text-[10px] uppercase">{label}</span>
                <input type="number" value={f} onChange={(e) => sf(num(e.target.value, 0))} className="w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-200" aria-label={`${label} from`} />
                <input type="number" value={t} onChange={(e) => st(num(e.target.value, 0))} className="w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-200" aria-label={`${label} to`} />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-7 p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono space-y-3">
          <h3 className="font-bold text-slate-200 uppercase text-[11px]">Shopping list {hero ? `— ${hero.name}` : ''}</h3>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-[#060914] border border-[#1f2e46] rounded"><div className="text-slate-500 text-[9px] uppercase">Grade mats</div><div className="text-sao-blue font-bold">{gradeTotals.length} kinds</div></div>
            <div className="p-2 bg-[#060914] border border-[#1f2e46] rounded"><div className="text-slate-500 text-[9px] uppercase">Star frags</div><div className="text-sao-gold font-bold">{formatNum(starFrags)}</div></div>
            <div className="p-2 bg-[#060914] border border-[#1f2e46] rounded"><div className="text-slate-500 text-[9px] uppercase">Level EXP</div><div className="text-sao-green font-bold">{formatNum(expNeed)}</div></div>
          </div>
          {gradeTotals.map((t) => <div key={t.id} className="flex justify-between border-b border-[#1f2e46]/40 py-1"><span className="text-slate-300">{itemName(t.id)}</span><span className="text-sao-blue font-bold">×{formatNum(t.amount)}</span></div>)}
          <p className="text-slate-500 text-[11px]">Bond track total: {formatNum(bondTotal)} friendship EXP (Lv 1→30). Train bands: {(heroTrains || []).length} rows — see Progression Lab.</p>
          <Link to={hero ? `/heroes/${hero.cfgHeroId}` : '/heroes'} className="text-sao-blue text-[11px] hover:underline">Open {hero?.name || 'hero'} in Encyclopedia →</Link>{' '}
          <Link to="/skills" className="text-sao-blue text-[11px] hover:underline">Skill 1→max calc →</Link>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[380px] overflow-y-auto">
          <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Star+ ladder ({JOBS[hero?.job]} · R{hero?.rank})</h3>
          {plusRows.map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">+{r.starPlus}: {(r.costItems || []).map((id, i) => `${itemName(id)}×${(r.costItemAmounts || [])[i]}`).join(', ')}</div>)}
          <h3 className="font-bold text-slate-200 uppercase text-[11px] mt-3 mb-2">Plus-point micro-grid (sample)</h3>
          {pointRows.map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-500">+{r.starPlus} · node {r.idx} Lv{r.level}: attr {r.attrType} +{r.attrValue}</div>)}
        </div>
        <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[380px] overflow-y-auto">
          <h3 className="font-bold text-slate-200 uppercase text-[11px] mb-2">Rank awakenings ({rankRows.length}) + role ranks ({roleRows.length})</h3>
          {rankRows.map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Rank {r.rank}: {(r.items || []).map((id, i) => `${itemName(id)}×${(r.itemAmounts || [])[i]}`).join(', ')}</div>)}
          {roleRows.map((r) => <div key={r.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-500">Role {r.roleRank}: attrs {JSON.stringify(r.attrs)?.slice(0, 48)}</div>)}
          {jobInfo && <p className="text-slate-500 mt-2">Energy ({JOBS[jobInfo.job]}): init {jobInfo.initEnergy} · round {jobInfo.roundEnergy} · action {jobInfo.actionEnergy} · onHit {jobInfo.onHitEnergy} · onKill {jobInfo.onKillEnergy}</p>}
        </div>
      </div>
    </div>
  );
}
