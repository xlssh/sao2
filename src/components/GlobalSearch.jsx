import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useGameData } from '../hooks/useGameData';

const isDummy = (n) => !n || /test|monster|jackpot/i.test(n);

/**
 * Global full-text search. Core tables (heroes, items, skills, gear, bosses)
 * are preloaded; any other scope the user has already visited is also indexed
 * opportunistically (no extra fetches — search only reads loaded tables).
 */
export default function GlobalSearch({ onNavigate }) {
  const data = useGameData();
  const { loading } = data;
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 2) return [];
    const out = [];
    const push = (group, name, to, sub) => {
      if (name && !isDummy(name) && name.toLowerCase().includes(needle)) out.push({ group, name, to, sub });
    };
    const cap = (n) => out.length < n;
    for (const h of data.heroes || []) {
      if (!cap(40)) break;
      push('Hero', h.name, `/heroes/${h.cfgHeroId}`, `#${h.cfgHeroId}`);
    }
    for (const s of [...(data.skillsActive || []), ...(data.skillsPassive || [])]) {
      if (!cap(60)) break;
      const id = s.cfgSkillActiveId ?? s.cfgSkillPassiveId;
      push('Skill', s.name, `/skills?q=${encodeURIComponent(s.name || '')}`, `#${id}`);
    }
    for (const it of data.items || []) {
      if (!cap(90)) break;
      push('Item', it.name, `/items?q=${encodeURIComponent(it.name || '')}`, `#${it.cfgItemId}`);
    }
    for (const e of data.equipments || []) {
      if (!cap(110)) break;
      push('Gear', e.name, `/smithy?part=${e.part}&q=${encodeURIComponent(e.name || '')}`, `#${e.cfgEquipmentId}`);
    }
    for (const b of data.bosses || []) {
      if (!cap(125)) break;
      const label = `Floor ${b.floor} Gatekeeper`;
      if (label.toLowerCase().includes(needle) || String(b.cfgBossId).includes(needle) || String(b.floor).includes(needle)) {
        out.push({ group: 'Boss', name: label, to: `/bosses?floor=${b.floor}`, sub: `#${b.cfgBossId}` });
      }
    }
    // Opportunistic: index already-loaded route tables (no fetching here).
    for (const c of data.chapters || []) {
      if (!cap(140)) break;
      push('Chapter', c.name, `/chapters?q=${encodeURIComponent(c.name || '')}`, `#${c.cfgChapterId}`);
    }
    for (const s of data.shops || []) {
      if (!cap(150)) break;
      const it = (data.items || []).find((i) => i.cfgItemId === s.cfgItemId);
      if (it) push('Shop', it.name, `/shops?q=${encodeURIComponent(it.name)}`, `#${s.cfgItemId}`);
    }
    for (const p of data.pets || []) {
      if (!cap(160)) break;
      push('Pet', p.name, `/pets?q=${encodeURIComponent(p.name || '')}`, `#${p.cfgPetId}`);
    }
    for (const t of [...(data.trials || []), ...(data.exams || [])]) {
      if (!cap(170)) break;
      const label = t.cfgTrialId != null ? `Trial #${t.cfgTrialId}` : `Exam #${t.recordId}`;
      if (label.toLowerCase().includes(needle)) out.push({ group: t.cfgTrialId != null ? 'Trial' : 'Exam', name: label, to: t.cfgTrialId != null ? '/trials' : '/exams', sub: `CP ${(t.cp || 0).toLocaleString()}` });
    }
    for (const w of data.questWanted || []) {
      if (!cap(180)) break;
      push('Wanted', w.name, `/quests?q=${encodeURIComponent(w.name || '')}`, `#${w.cfgQuestWantedId}`);
    }
    return out.slice(0, 30);
  }, [q, data]);

  return (
    <div className="relative w-full max-w-md">
      <label htmlFor="global-search" className="sr-only">Search heroes, skills, items, gear, bosses and more</label>
      <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" aria-hidden="true" />
      <input
        id="global-search"
        type="search"
        autoComplete="off"
        placeholder={loading ? 'Indexing database…' : 'Search heroes, skills, items, gear, bosses… (min 2 chars)'}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => { if (e.key === 'Escape') { setQ(''); setOpen(false); } }}
        className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sao-blue focus:shadow-sao-glow"
      />
      {open && results.length > 0 && (
        <ul className="absolute z-50 mt-1 w-full max-h-80 overflow-y-auto bg-[#0c1322] border border-[#1f2e46] rounded shadow-xl" role="listbox" aria-label="Search results">
          {results.map((r, i) => (
            <li key={`${r.group}-${r.name}-${i}`}>
              <Link
                to={r.to}
                onClick={() => { setOpen(false); onNavigate?.(); }}
                className="flex items-center justify-between px-3 py-2 text-xs hover:bg-sao-blue/10 focus:bg-sao-blue/10 focus:outline-none"
              >
                <span className="text-slate-200 truncate">{r.name}</span>
                <span className="ml-2 shrink-0 text-[9px] font-mono uppercase text-slate-500">{r.group} {r.sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {open && q.trim().length >= 2 && results.length === 0 && (
        <div className="absolute z-50 mt-1 w-full bg-[#0c1322] border border-[#1f2e46] rounded p-3 text-xs text-slate-500 font-mono">
          No matches in loaded index. Visit more sections to widen search.
        </div>
      )}
    </div>
  );
}
