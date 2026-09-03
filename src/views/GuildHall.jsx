import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum } from '../lib/calc';

export default function GuildHall() {
  const { guilds, guildTechs, guildDonates, guildPrivileges, stewards, stewardLevels, items } = useGameData();
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [tab, setTab] = useState('guild');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Coalition" title="Guild Hall & Stewards" desc="Guild levels, tech research, donations, role privileges and homeland stewards." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Guild tables">
        {[['guild', `Guild (${guilds?.length || 0})`], ['tech', `Tech (${guildTechs?.length || 0})`], ['roles', 'Privileges'], ['steward', `Stewards (${stewards?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter…" right={<span>{guildDonates?.length || 0} donate tiers · {stewardLevels?.length || 0} steward levels</span>} />

      {tab === 'guild' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {(guilds || []).map((g) => (
            <div key={g.level} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono text-center">
              <div className="font-black text-sao-blue">Lv {g.level}</div>
              <div className="text-slate-400 mt-1">{g.maxMemberCount} members</div>
              <div className="text-slate-500 text-[10px]">fund {formatNum(g.requireFund)}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'tech' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[560px] overflow-y-auto pr-1">
          {(guildTechs || []).filter((t) => String(t.cfgGuildTechId ?? t.recordId ?? '').includes(q)).slice(0, 120).map((t, i) => (
            <div key={t.recordId || i} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono">
              <div className="text-slate-300 font-bold">Tech #{t.recordId} · Lv{t.level}</div>
              <div className="text-slate-500">{(t.costItems || t.items || []).map((id, j) => `${itemName(id)}×${((t.costItemAmounts || t.itemAmounts || [])[j])}`).join(' · ')}</div>
            </div>
          ))}
          <div className="p-3 border border-dashed border-[#1f2e46] rounded text-[11px] font-mono text-slate-500 md:col-span-2">
            Donations: {(guildDonates || []).map((d, i) => <span key={i} className="mr-3">T{i}: {itemName(d.costItemId || d.cfgItemId)}×{d.costItemAmount}</span>)}
          </div>
        </div>
      )}
      {tab === 'roles' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {(guildPrivileges || []).map((p, i) => (
            <div key={i} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
              <div className="font-bold text-slate-200">{p.name} <span className="text-slate-500">pos {p.position}</span></div>
              <div className="text-slate-500 text-[11px] mt-1">kick {p.kick ? '✓' : '—'} · approve {p.approve ? '✓' : '—'} · transfer {p.transfer ? '✓' : '—'}</div>
            </div>
          ))}
        </div>
      )}
      {tab === 'steward' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded">
            {(stewards || []).map((s) => <div key={s.cfgStewardId} className="border-b border-[#1f2e46]/40 py-1 text-slate-300">Steward #{s.cfgStewardId} Q{s.quality} · {itemName(s.itemId1)}×{s.itemAmount1}</div>)}
          </div>
          <div className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded max-h-[420px] overflow-y-auto">
            {(stewardLevels || []).filter((s) => String(s.level || '').includes(q) || String(s.quality || '').includes(q)).slice(0, 80).map((s) => <div key={s.recordId} className="border-b border-[#1f2e46]/40 py-1 text-slate-400">Q{s.quality} Lv{s.level} ×{(s.ratio)}: {(s.costItems || []).map((id, i) => `${itemName(id)}×${(s.costItemAmounts || [])[i]}`).join(', ')}</div>)}
          </div>
        </div>
      )}
    </div>
  );
}
