import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';

/** Shared paginated filterable grid header. Keeps all new views consistent + accessible. */
export function FilterBar({ value, onChange, placeholder = 'Filter records…', right }) {
  return (
    <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-[#0c1322]/50 border border-[#1f2e46] p-3 rounded-lg">
      <div className="relative w-full sm:max-w-xs">
        <label className="sr-only" htmlFor={`filter-${placeholder}`}>{placeholder}</label>
        <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        <input
          id={`filter-${placeholder}`}
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-sao-blue"
        />
      </div>
      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">{right}</div>
    </div>
  );
}

export function usePagination(rows, perPage = 48) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil((rows?.length || 0) / perPage));
  const safe = Math.min(page, pages - 1);
  const slice = useMemo(() => (rows || []).slice(safe * perPage, safe * perPage + perPage), [rows, safe, perPage]);
  return { slice, page: safe, pages, setPage, total: rows?.length || 0 };
}

export function Pager({ page, pages, total, onPage }) {
  if (pages <= 1) return <p className="text-[10px] font-mono text-slate-500">{total} records</p>;
  return (
    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-400">
      <button disabled={page === 0} onClick={() => onPage(0)} className="px-2 py-1 border border-[#1f2e46] rounded disabled:opacity-40 hover:border-sao-blue" aria-label="First page">«</button>
      <button disabled={page === 0} onClick={() => onPage(page - 1)} className="px-2 py-1 border border-[#1f2e46] rounded disabled:opacity-40 hover:border-sao-blue" aria-label="Previous page">‹</button>
      <span>Page {page + 1} / {pages} · {total} records</span>
      <button disabled={page >= pages - 1} onClick={() => onPage(page + 1)} className="px-2 py-1 border border-[#1f2e46] rounded disabled:opacity-40 hover:border-sao-blue" aria-label="Next page">›</button>
    </div>
  );
}

export function SectionTitle({ kicker, title, desc }) {
  return (
    <div className="bg-[#0c1322]/60 border border-sao-blue/30 p-4 rounded-lg">
      <p className="text-[10px] font-bold tracking-widest text-sao-blue uppercase">{kicker}</p>
      <h2 className="text-lg font-black text-slate-100 mt-0.5">{title}</h2>
      {desc && <p className="text-xs text-slate-400 mt-1 leading-relaxed">{desc}</p>}
    </div>
  );
}
