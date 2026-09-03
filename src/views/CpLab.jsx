import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { SectionTitle } from '../components/DataSection';
import { cpFromAttrs, applyRatios, formatNum } from '../lib/calc';

const ATTRS = ['HP', 'PHY_A', 'MAG_A', 'PHY_D', 'MAG_D', 'SPD', 'PEN', 'PARRY', 'CRIT', 'CRIT_D', 'HIT', 'DODGE'];
const WEIGHTS = ['×0.5', '×1', '×1', '×1.4', '×1.4', '×2', '×30', '×30', '×45', '×8', '×30', '×30'];

export default function CpLab() {
  const { heroes, heroRanks, heroLevels, heroGrades, heroStars } = useGameData();
  const [heroQ, setHeroQ] = useState('');
  const [heroId, setHeroId] = useState(null);
  const [level, setLevel] = useState(60);
  const [grade, setGrade] = useState(10);
  const [star, setStar] = useState(5);

  const options = useMemo(() => (heroes || []).filter((h) =>
    h.name && !/test|monster/i.test(h.name) && h.name.toLowerCase().includes(heroQ.toLowerCase())).slice(0, 40), [heroes, heroQ]);
  const hero = useMemo(() => (heroes || []).find((h) => h.cfgHeroId === heroId) || options[0], [heroes, heroId, options]);

  const calc = useMemo(() => {
    if (!hero) return null;
    const rankRow = (heroRanks || []).find((r) => r.cfgHeroId === hero.cfgHeroId && r.rank === hero.rank);
    if (!rankRow) return null;
    const base = rankRow.attrs || [];
    const ratio = (heroLevels || []).find((l) => l.level === level)?.ratio ?? 1;
    const leveled = base.map((v) => v * ratio);
    const gradeRow = (heroGrades || []).filter((r) => r.rank === hero.rank && r.elemType === hero.elemType && r.grade <= grade).pop();
    const starRow = (heroStars || []).filter((s) => s.star <= star).pop();
    const withGrade = applyRatios(leveled, gradeRow?.totalAttrRatios);
    const withStar = applyRatios(withGrade, starRow?.totalAttrRatios);
    return { base, ratio, leveled, withGrade, final: withStar, gradeRow, starRow, cp: cpFromAttrs(withStar), cpBase: cpFromAttrs(base) };
  }, [hero, heroRanks, heroLevels, heroGrades, heroStars, level, grade, star]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="CP lab" title="CP & Stat Estimator" desc="Client CP formula (CPCalculator.js:7) over rank base attrs × level ratio × grade/star bonuses. ESTIMATE — suits, gear, talents, shrine and passives stack on top; damage itself is server-side." />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-3 text-xs font-mono">
          <label className="block"><span className="text-slate-500 text-[10px] uppercase">Hero</span>
            <input value={heroQ} onChange={(e) => { setHeroQ(e.target.value); setHeroId(null); }} placeholder="Type to filter roster…" className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1.5 text-slate-200" /></label>
          <div className="grid grid-cols-2 gap-1 max-h-40 overflow-y-auto">
            {options.map((h) => (
              <button key={h.cfgHeroId} onClick={() => setHeroId(h.cfgHeroId)}
                className={`px-2 py-1 border rounded text-left truncate ${hero?.cfgHeroId === h.cfgHeroId ? 'border-sao-blue text-sao-blue' : 'border-[#1f2e46] text-slate-300 hover:border-sao-blue/40'}`}>{h.name}</button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="block"><span className="text-slate-500 text-[10px] uppercase">Level</span>
              <input type="number" value={level} onChange={(e) => setLevel(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-200" /></label>
            <label className="block"><span className="text-slate-500 text-[10px] uppercase">Grade</span>
              <input type="number" value={grade} onChange={(e) => setGrade(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-200" /></label>
            <label className="block"><span className="text-slate-500 text-[10px] uppercase">Star</span>
              <input type="number" value={star} onChange={(e) => setStar(Number(e.target.value))} className="mt-1 w-full bg-[#060914] border border-[#1f2e46] rounded px-2 py-1 text-slate-200" /></label>
          </div>
          {hero && <Link to={`/heroes/${hero.cfgHeroId}`} className="text-sao-blue text-[11px] hover:underline">Open in Encyclopedia →</Link>}
        </div>
        <div className="lg:col-span-7 p-4 bg-[#0c1322] border border-sao-blue/30 rounded text-xs font-mono">
          {!calc ? <p className="text-slate-500">No rank-attr row for this hero.</p> : (
            <>
              <div className="text-center py-3 border-b border-[#1f2e46]/50">
                <span className="text-slate-500 text-[10px] uppercase block">Estimated CP (base {formatNum(calc.cpBase)})</span>
                <span className="text-4xl font-black text-sao-blue">{formatNum(calc.cp)}</span>
                <span className="text-slate-500 text-[10px] block mt-1">Lv ratio ×{calc.ratio} · grade ≤{grade} · star ≤{star}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 mt-3">
                {ATTRS.map((name, i) => (
                  <div key={name} className="p-1.5 bg-[#060914] border border-[#1f2e46]/60 rounded">
                    <div className="text-slate-500 text-[9px]">{name} <span className="text-slate-600">{WEIGHTS[i]}</span></div>
                    <div className="text-slate-200 font-bold">{formatNum(Math.round(calc.final[i]))}</div>
                  </div>
                ))}
              </div>
              <p className="text-slate-600 text-[10px] mt-3">Attr order assumption [HP, PATK, MATK, PDEF, MDEF, SPD, PEN, PARRY, CRIT, CRITDMG, HIT, DODGE] per client formula weights. Element wheel: Earth&gt;Wind&gt;Fire&gt;Water&gt;Earth.</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
