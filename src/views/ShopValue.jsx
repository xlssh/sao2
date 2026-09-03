import React, { useMemo, useState } from 'react';
import { useGameData } from '../hooks/useGameData';
import { FilterBar, SectionTitle } from '../components/DataSection';
import { formatNum, weightToProb } from '../lib/calc';

export default function ShopValue() {
  const { shopTimed, shopTimedLottery, products, swops, swopRefresh, items } = useGameData();
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('lottery');

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => (id === 0 ? '—' : m[id] || `#${id}`);
  }, [items]);

  const lotteryEV = useMemo(() => {
    const byShop = new Map();
    for (const l of shopTimedLottery || []) {
      if (!byShop.has(l.cfgShopTimedId)) byShop.set(l.cfgShopTimedId, []);
      byShop.get(l.cfgShopTimedId).push(l);
    }
    const shopById = new Map((shopTimed || []).map((s) => [s.cfgShopTimedId, s]));
    return [...byShop.entries()]
      .filter(([id]) => !q || String(id).includes(q))
      .slice(0, 60)
      .map(([id, list]) => {
        const shop = shopById.get(id);
        const total = list.reduce((a, r) => a + (r.weight || 0), 0) || 1;
        const top = [...list].sort((a, b) => b.weight - a.weight).slice(0, 5);
        return { id, shop, list, total, top };
      });
  }, [shopTimedLottery, shopTimed, q]);

  const swopBest = useMemo(() => {
    const best = new Map();
    for (const s of swops || []) {
      if (q && !String(s.getItemId).includes(q) && !String(s.costItemId).includes(q)) continue;
      const cur = best.get(s.getItemId);
      const rate = s.getItemAmount ? (s.costItemAmount / s.getItemAmount) : Infinity;
      if (!cur || rate < cur.rate) best.set(s.getItemId, { ...s, rate });
    }
    return [...best.values()].slice(0, 80);
  }, [swops, q]);

  return (
    <div className="space-y-4">
      <SectionTitle kicker="Economy" title="Shop Value Comparator" desc="Lottery expected-value vs price, best exchange rate per item, refresh costs and top-up packs. Prices are datamined; judge pulls by EV, not hype." />
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Shop value tables">
        {[['lottery', `Lottery EV (${shopTimedLottery?.length || 0})`], ['swop', `Best rates (${swops?.length || 0})`], ['packs', `Packs (${products?.length || 0})`]].map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`px-4 py-1.5 border text-xs font-bold rounded ${tab === id ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' : 'border-[#1f2e46] text-slate-400 hover:text-slate-200'}`}>{label}</button>
        ))}
      </div>
      <FilterBar value={q} onChange={setQ} placeholder="Filter by item id…" right={<span>{swopRefresh?.length || 0} refresh tiers</span>} />

      {tab === 'lottery' && (
        <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
          {lotteryEV.map(({ id, shop, total, top }) => (
            <div key={id} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
              <div className="flex justify-between text-slate-300">
                <span className="font-bold">Timed shop #{id} · S{shop?.series}</span>
                <span className="text-sao-blue font-bold">Price {formatNum(shop?.price)} {itemName(shop?.costItemId)}</span>
              </div>
              {top.map((l, i) => (
                <div key={i} className="flex justify-between border-b border-[#1f2e46]/30 py-0.5 text-slate-400">
                  <span>{itemName(l.cfgItemId)} ×{formatNum(l.amount)}</span>
                  <span>{(weightToProb(l.weight, total) * 100).toFixed(2)}%</span>
                </div>
              ))}
            </div>
          ))}
          {lotteryEV.length === 0 && <p className="text-slate-500 text-xs font-mono">No lottery shops match.</p>}
        </div>
      )}
      {tab === 'swop' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[580px] overflow-y-auto pr-1">
          {swopBest.map((s) => (
            <div key={s.cfgSwopId} className="p-2.5 bg-[#0c1322] border border-[#1f2e46] rounded text-[11px] font-mono flex justify-between gap-2">
              <span className="text-sao-green font-bold">{itemName(s.getItemId)} ×{formatNum(s.getItemAmount)}</span>
              <span className="text-slate-400 text-right">best: {itemName(s.costItemId)} ×{formatNum(s.costItemAmount)}</span>
            </div>
          ))}
          <div className="p-3 border border-dashed border-[#1f2e46] rounded text-[11px] font-mono text-slate-500 md:col-span-2">
            Refresh tiers: {(swopRefresh || []).map((r, i) => <span key={i} className="mr-3">T{r.type}: {itemName(r.refreshItemId)}×{r.refreshItemAmount}+{r.refreshItemAmountAdd}/hit (cap {r.dailyMaxCount})</span>)}
          </div>
        </div>
      )}
      {tab === 'packs' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {(products || []).map((p) => (
            <div key={p.cfgProductId} className="p-3 bg-[#0c1322] border border-[#1f2e46] rounded text-xs font-mono">
              <div className="flex justify-between"><span className="font-bold text-slate-200">{p.name}</span><span className="text-sao-green font-bold">${p.price} · +{p.vipExp} VIP</span></div>
              <div className="text-slate-500 mt-1">{(p.items || []).map((id, i) => `${itemName(id)}×${(p.amounts || [])[i]}`).join(' · ')}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
