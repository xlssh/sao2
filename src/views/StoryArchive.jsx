import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';

const CONSENT_KEY = 'sao2-story-consent';

export default function StoryArchive() {
  const { dramas, dramaWords } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [dramaId, setDramaId] = useState(null);
  const [consent, setConsent] = useState(() => {
    try { return sessionStorage.getItem(CONSENT_KEY) === '1'; } catch { return false; }
  });

  const list = useMemo(() => (dramas || []).filter((d) =>
    (d.name || '').toLowerCase().includes(q.toLowerCase()) || String(d.cfgDramaId).includes(q)).slice(0, 200), [dramas, q]);

  const lines = useMemo(() => {
    if (dramaId == null || !dramaWords) return [];
    return dramaWords.filter((w) => w.cfgDramaId === dramaId).sort((a, b) => a.cfgWordId - b.cfgWordId).slice(0, 500);
  }, [dramaId, dramaWords]);

  const active = useMemo(() => (dramas || []).find((d) => d.cfgDramaId === dramaId), [dramas, dramaId]);

  const grant = () => {
    try { sessionStorage.setItem(CONSENT_KEY, '1'); } catch { /* private mode */ }
    setConsent(true);
  };

  if (!consent) {
    return (
      <div className="space-y-4">
        <SectionTitle kicker="Story archive" title="Drama Scripts" desc={`${dramas?.length || 0} scripts · ${dramaWords?.length || 0} dialogue lines datamined.`} />
        <div className="p-8 bg-[#0c1322] border border-sao-orange/40 rounded text-center max-w-xl mx-auto space-y-4">
          <h3 className="text-sm font-black text-sao-orange uppercase">⚠ Spoiler gate</h3>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">Drama scripts contain full story dialogue. Lists below stay titles-only until you opt in for this session.</p>
          <button onClick={grant} className="px-6 py-2 bg-sao-orange/10 border border-sao-orange/50 text-sao-orange text-xs font-bold rounded hover:bg-sao-orange/20">Reveal dialogue (I accept spoilers)</button>
          <div className="pt-2 border-t border-[#1f2e46]/50">
            <p className="text-[10px] font-mono text-slate-500 mb-2">Titles only ({list.length}):</p>
            <div className="flex flex-wrap gap-1.5 justify-center max-h-40 overflow-y-auto">
              {list.slice(0, 60).map((d) => <span key={d.cfgDramaId} className="text-[10px] font-mono text-slate-400 border border-[#1f2e46] rounded px-2 py-0.5">#{d.cfgDramaId} {d.name}</span>)}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Story archive" title="Drama Scripts" desc="Full dialogue viewer. Spoiler consent granted for this session." />
      <FilterBar value={q} onChange={setQ} placeholder="Search scripts…" right={<button onClick={() => { try { sessionStorage.removeItem(CONSENT_KEY); } catch {} setConsent(false); }} className="text-sao-orange hover:underline">Re-hide spoilers</button>} />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
          {list.map((d) => (
            <div key={d.cfgDramaId} onClick={() => setDramaId(d.cfgDramaId)}
              className={`p-2.5 border rounded text-xs cursor-pointer ${dramaId === d.cfgDramaId ? 'border-sao-blue bg-sao-blue/5' : 'bg-[#0c1322] border-[#1f2e46] hover:border-sao-blue/40'}`}>
              <span className="font-bold text-slate-200">{d.name}</span>
              <span className="text-slate-500 font-mono text-[10px] ml-2">#{d.cfgDramaId} · T{d.type}</span>
            </div>
          ))}
        </div>
        <div className="lg:col-span-7">
          {!active ? <div className="p-8 border border-dashed border-[#1f2e46] rounded text-center text-xs text-slate-500 font-mono">Pick a script.</div> : (
            <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-2 max-h-[560px] overflow-y-auto">
              <h3 className="font-black text-slate-100">{active.name} <span className="text-slate-500 font-mono text-[10px] font-normal">#{active.cfgDramaId} · {lines.length} lines</span></h3>
              {lines.map((w) => (
                <div key={w.cfgWordId} className={`p-2.5 rounded border text-[11px] font-mono ${w.side === 1 ? 'bg-sao-blue/5 border-sao-blue/20 ml-0 mr-8' : 'bg-[#060914] border-[#1f2e46]/60 ml-8 mr-0'}`}>
                  <div className="text-sao-blue text-[10px] font-bold">{w.name} <span className="text-slate-600">#{w.cfgWordId}</span></div>
                  <p className="text-slate-300 mt-0.5 leading-relaxed">{w.content}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
