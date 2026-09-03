import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { parseRateString, expectedPulls, formatNum } from '../lib/calc';
import { Calendar, Compass, Sparkles, TrendingUp, HelpCircle, RefreshCw, Star, Info, Zap, List } from 'lucide-react';

const ELEMENTS = {
  1: { name: 'Earth', color: 'text-amber-500' },
  2: { name: 'Water', color: 'text-sao-blue' },
  3: { name: 'Fire', color: 'text-sao-red' },
  4: { name: 'Wind', color: 'text-sao-green' }
};

export default function GachaTimeline() {
  const { gachas, heroes, gachaStores, gachaPreviews, items, loading, error } = useGameData();

  const [simulationBanner, setSimulationBanner] = useState(null);
  const [summonResults, setSummonResults] = useState([]);
  const [totalSummons, setTotalSummons] = useState(0);
  const [urCount, setUrCount] = useState(0);
  const [ssrCount, setSsrCount] = useState(0);

  // Collapsible Drop Pool State
  const [showDropPool, setShowDropPool] = useState(false);

  // Live clock: banner statuses are always computed against the actual current date.
  const today = useMemo(() => new Date(), []);
  const todayLabel = useMemo(
    () => today.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    [today]
  );

  // Compute all calendar banners
  const banners = useMemo(() => {
    if (!gachas || !heroes) return [];

    return gachas.filter(g => g.openDate && g.openDate.startsWith('2026'))
      .map(banner => {
        const hero = heroes.find(h => h.cfgHeroId === banner.gachaFlagHeroId);
        const durationDays = banner.openHours / 24;
        const startDate = new Date(banner.openDate);
        const endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + durationDays);

        let status = 'past';
        let daysLeftStr = '';

        if (today >= startDate && today <= endDate) {
          status = 'active';
          const diff = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24));
          daysLeftStr = `${diff}d remaining`;
        } else if (today < startDate) {
          status = 'upcoming';
          const diff = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));
          daysLeftStr = `Starts in ${diff}d`;
        } else {
          status = 'past';
          daysLeftStr = 'Expired';
        }

        return {
          ...banner,
          hero,
          startDate: banner.openDate,
          endDate: endDate.toISOString().split('T')[0],
          durationDays,
          status,
          daysLeftStr
        };
      }).sort((a, b) => {
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (a.status !== 'active' && b.status === 'active') return 1;
        if (a.status === 'upcoming' && b.status === 'past') return -1;
        if (a.status === 'past' && b.status === 'upcoming') return 1;
        return new Date(b.startDate) - new Date(a.startDate);
      });
  }, [gachas, heroes, today]);

  // Compute precise Drop Pool percentages for selected banner
  const bannerPool = useMemo(() => {
    if (!gachaStores || !simulationBanner || !heroes) return [];

    // Filter drop items where cfgGachaId matches banner id (or fallback to Diamond General 201 if empty)
    let itemsInPool = gachaStores.filter(store => store.cfgGachaId === simulationBanner.cfgGachaId);
    if (itemsInPool.length === 0) {
      itemsInPool = gachaStores.filter(store => store.cfgGachaId === 201);
    }

    const totalWeight = itemsInPool.reduce((acc, curr) => acc + (curr.weight || 0), 0) || 1;

    return itemsInPool.map(store => {
      // Map shard items to actual hero name
      const mappedHeroId = store.cfgItemId >= 4000 && store.cfgItemId < 5000 
        ? store.cfgItemId - 3000 
        : store.cfgItemId;
      
      const hero = heroes.find(h => h.cfgHeroId === mappedHeroId || h.cfgHeroId === store.cfgItemId);
      const name = hero ? hero.name : `Reward Shard ID #${store.cfgItemId}`;
      const rank = hero ? hero.rank : 3;

      const prob = ((store.weight || 0) / totalWeight) * 100;

      return {
        ...store,
        name,
        rank,
        prob
      };
    }).sort((a, b) => b.prob - a.prob);
  }, [gachaStores, simulationBanner, heroes]);

  // Set default banner on load
  React.useEffect(() => {
    if (banners.length > 0 && !simulationBanner) {
      const active = banners.find(b => b.status === 'active') || banners[0];
      setSimulationBanner(active);
    }
  }, [banners, simulationBanner]);

  // Real per-banner rates from cfg_gacha (rate2..rate5 strings), fallback to legacy sim rates.
  const bannerRates = useMemo(() => {
    if (!simulationBanner) return { ur: 0.0022, ssr: 0.0196, sr: 0.2507, r: 0.7275 };
    const r5 = parseRateString(simulationBanner.rate5);
    const r4 = parseRateString(simulationBanner.rate4);
    const r3 = parseRateString(simulationBanner.rate3);
    const r2 = parseRateString(simulationBanner.rate2);
    const sum = r5 + r4 + r3 + r2;
    if (sum <= 0) return { ur: 0.0022, ssr: 0.0196, sr: 0.2507, r: 0.7275 };
    return { ur: r5 / sum, ssr: r4 / sum, sr: r3 / sum, r: r2 / sum };
  }, [simulationBanner]);

  // Per-hero rate-up table for the active banner (cfg_gacha_preview).
  const bannerHeroRates = useMemo(() => {
    if (!simulationBanner || !gachaPreviews) return [];
    return gachaPreviews
      .filter((p) => p.cfgGachaId === simulationBanner.cfgGachaId)
      .map((p) => ({ ...p, hero: (heroes || []).find((h) => h.cfgHeroId === p.cfgHeroId) }))
      .sort((a, b) => (b.isUp ? 1 : 0) - (a.isUp ? 1 : 0));
  }, [simulationBanner, gachaPreviews, heroes]);

  const pity = useMemo(() => {
    if (!simulationBanner) return null;
    const count = simulationBanner.gachaFlagCount || 0;
    if (!count) return null;
    const hero = (heroes || []).find((h) => h.cfgHeroId === simulationBanner.gachaFlagHeroId);
    return {
      count,
      heroName: hero ? hero.name : (simulationBanner.gachaFlagHeroId ? `#${simulationBanner.gachaFlagHeroId}` : 'rate-up hero'),
      init: simulationBanner.gachaFlagInitRatio || 0,
      add: simulationBanner.gachaFlagAddRatio || 0,
    };
  }, [simulationBanner, heroes]);

  const pullCost = useMemo(() => {
    if (!simulationBanner || !items) return null;
    const cur = items.find((i) => i.cfgItemId === simulationBanner.consumeItemId);
    return { id: simulationBanner.consumeItemId, name: cur ? cur.name : (simulationBanner.consumeItemId ? `#${simulationBanner.consumeItemId}` : 'Diamonds ×200 / pull') };
  }, [simulationBanner, items]);

  // Gacha Summon Simulator Logic (uses the banner's real rank rates)
  const handleSummon = (count) => {
    if (!simulationBanner || !heroes) return;

    const urPool = heroes.filter(h => h.rank === 5 && !h.hidden);
    const ssrPool = heroes.filter(h => h.rank === 4 && !h.hidden);
    const srPool = heroes.filter(h => h.rank === 3 && !h.hidden);
    const rPool = heroes.filter(h => h.rank === 2 && !h.hidden);

    const results = [];
    let localUr = 0;
    let localSsr = 0;

    for (let i = 0; i < count; i++) {
      const rand = Math.random();
      let pulledHero = null;

      if (rand < bannerRates.ur) {
        localUr++;
        if (simulationBanner.hero && simulationBanner.hero.rank === 5 && Math.random() < 0.5) {
          pulledHero = simulationBanner.hero;
        } else {
          pulledHero = urPool[Math.floor(Math.random() * urPool.length)] || heroes[0];
        }
      } else if (rand < (bannerRates.ur + bannerRates.ssr)) {
        localSsr++;
        if (simulationBanner.hero && simulationBanner.hero.rank === 4 && Math.random() < 0.5) {
          pulledHero = simulationBanner.hero;
        } else {
          pulledHero = ssrPool[Math.floor(Math.random() * ssrPool.length)] || heroes[0];
        }
      } else if (rand < (bannerRates.ur + bannerRates.ssr + bannerRates.sr)) {
        pulledHero = srPool[Math.floor(Math.random() * srPool.length)] || heroes[0];
      } else {
        pulledHero = rPool[Math.floor(Math.random() * rPool.length)] || heroes[0];
      }

      results.push(pulledHero);
    }

    setSummonResults(results);
    setTotalSummons(prev => prev + count);
    setUrCount(prev => prev + localUr);
    setSsrCount(prev => prev + localSsr);
  };

  const handleResetSimulator = () => {
    setSummonResults([]);
    setTotalSummons(0);
    setUrCount(0);
    setSsrCount(0);
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ ALIGNING MULTIVERSE SUMMON SECTORS...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse gacha parameters: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Immersive HUD Banner Section */}
      <div className="bg-sao-slate/60 border border-sao-blue/30 p-5 rounded-lg shadow-sao-glow hologram-grid">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-sao-blue flex items-center gap-2">
              <Compass className="h-5 w-5" /> GACHA CHRONICLES
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Analyzing future recruitment timelines, rate configurations, and featured crossover heroes.
            </p>
          </div>

          <div className="bg-sao-orange/10 border border-sao-orange/40 px-4 py-2 rounded text-xs font-mono">
            <span className="text-slate-400 block text-[10px] uppercase">Simulation Date Clock</span>
            <span className="font-bold text-sao-orange animate-pulse">{todayLabel} (LIVE)</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recruitment Timeline (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-4">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">ACTIVE & FUTURE RECRUITMENTS</span>
          
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {banners.map((banner) => {
              const isSimulationActive = simulationBanner?.cfgGachaId === banner.cfgGachaId;
              return (
                <div 
                  key={banner.cfgGachaId}
                  onClick={() => {
                    setSimulationBanner(banner);
                    setSummonResults([]); // Clear results on banner swap
                    setShowDropPool(false); // Reset pool view
                  }}
                  className={`p-4 border bg-sao-slate/40 transition-all duration-300 cursor-pointer flex justify-between items-center group ${
                    isSimulationActive
                      ? 'border-sao-blue bg-sao-slate/70 shadow-sao-glow scale-[1.01]'
                      : 'border-sao-border hover:border-sao-blue/40 hover:bg-sao-slate/60'
                  } sao-clip-poly`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase ${
                        banner.status === 'active' 
                          ? 'bg-sao-green/10 text-sao-green border border-sao-green/30' 
                          : banner.status === 'upcoming'
                            ? 'bg-sao-blue/10 text-sao-blue border border-sao-blue/30'
                            : 'bg-slate-800 text-slate-500 border border-slate-700'
                      }`}>
                        {banner.status}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono font-bold">Banner ID #{banner.cfgGachaId}</span>
                    </div>

                    <h3 className="font-bold text-slate-100 group-hover:text-sao-blue transition-colors text-sm">
                      {banner.hero ? `Featured: ${banner.hero.name}` : banner.name}
                    </h3>
                    
                    <p className="text-[10px] text-slate-400 font-mono">
                      Featured Class: <span className="text-sao-orange">{banner.hero?.brief || 'General Pool'}</span>
                    </p>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="text-xs font-bold text-sao-blue">{banner.daysLeftStr}</span>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {banner.startDate} ~ {banner.endDate}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Summon Simulator Dashboard (Right 5-columns) */}
        <div className="lg:col-span-5 space-y-4">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">IMMERSIBLE RECRUIT SIMULATOR</span>
          
          {simulationBanner ? (
            <div className="bg-sao-slate/70 border border-sao-blue/40 p-5 rounded-lg shadow-sao-glow space-y-6 relative hologram-grid">
              
              {/* Simulator Header */}
              <div className="border-b border-sao-blue/30 pb-3 flex justify-between items-center">
                <div>
                  <span className="text-[9px] text-sao-blue font-bold tracking-wider block uppercase">ACTIVE SIMULATOR GATEWAY</span>
                  <h4 className="text-sm font-black text-slate-100 uppercase">{simulationBanner.hero?.name || 'Standard Pool'}</h4>
                </div>
                <button 
                  onClick={handleResetSimulator}
                  className="text-[10px] bg-red-950/20 border border-sao-red/50 text-sao-red px-2 py-0.5 rounded font-mono hover:bg-red-900/30 transition-all"
                >
                  Reset HUD
                </button>
              </div>

              {/* Summon Stats Block */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono bg-[#060914] p-3 rounded border border-[#1f2e46]">
                <div className="border-r border-[#1f2e46]/50">
                  <span className="text-slate-500 text-[9px] uppercase block">Pulls</span>
                  <span className="font-bold text-slate-200">{totalSummons}</span>
                </div>
                <div className="border-r border-[#1f2e46]/50">
                  <span className="text-slate-500 text-[9px] uppercase block">UR Pulls ({(bannerRates.ur * 100).toFixed(2)}%)</span>
                  <span className="font-bold text-sao-red">{urCount}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-[9px] uppercase block">SSR Pulls ({(bannerRates.ssr * 100).toFixed(2)}%)</span>
                  <span className="font-bold text-sao-orange">{ssrCount}</span>
                </div>
              </div>

              {/* Interactive Summons buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={() => handleSummon(1)}
                  className="py-2.5 bg-sao-blue/10 hover:bg-sao-blue/30 border border-sao-blue/50 text-sao-blue font-bold text-xs uppercase tracking-wider rounded transition-all shadow-inner"
                >
                  Summon x1
                </button>
                <button
                  onClick={() => handleSummon(10)}
                  className="py-2.5 bg-sao-orange/10 hover:bg-sao-orange/30 border border-sao-orange/50 text-sao-orange font-bold text-xs uppercase tracking-wider rounded transition-all shadow-inner"
                >
                  Summon x10
                </button>
              </div>

              {/* Summon Output Grid */}
              <div className="space-y-2">
                <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">RECRUITMENT OUTPUT MATRIX</span>
                
                {summonResults.length > 0 ? (
                  <div className="grid grid-cols-5 gap-2 bg-[#060914]/40 border border-[#1f2e46] p-3 rounded max-h-[220px] overflow-y-auto">
                    {summonResults.map((result, idx) => {
                      const isUR = result.rank === 5;
                      const isSSR = result.rank === 4;
                      return (
                        <div 
                          key={idx}
                          className={`p-1 border rounded text-center aspect-square flex flex-col justify-between items-center transition-all ${
                            isUR 
                              ? 'border-sao-red bg-sao-red/10 shadow-[0_0_8px_rgba(255,42,42,0.4)]' 
                              : isSSR 
                                ? 'border-sao-orange bg-sao-orange/10 shadow-[0_0_8px_rgba(255,156,0,0.4)]' 
                                : 'border-[#1f2e46] bg-[#162235]/10'
                          }`}
                        >
                          <span className="text-[8px] font-mono text-slate-500">#{result.cfgHeroId}</span>
                          <span className="text-[9px] font-bold text-slate-200 line-clamp-1 truncate w-full px-0.5">{result.name}</span>
                          <span className={`text-[8px] font-black ${isUR ? 'text-sao-red' : isSSR ? 'text-sao-orange' : 'text-slate-500'}`}>
                            {isUR ? 'UR' : isSSR ? 'SSR' : 'SR/R'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="bg-[#060914]/20 border border-dashed border-[#1f2e46] rounded p-6 text-center text-xs text-slate-500 font-mono">
                    Activate the recruitment payload above to inject mock summon results into the simulator sectors.
                  </div>
                )}
              </div>

              {/* Banner Details Info panel (real datamined odds) */}
              <div className="bg-[#060914]/60 border border-[#1f2e46] rounded p-3 text-[10px] text-slate-500 font-mono space-y-1">
                <div className="flex justify-between">
                  <span>UR / 5★ (banner rate5)</span>
                  <span className="text-sao-red">{simulationBanner.rate5 || '—'} → sim {(bannerRates.ur * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>SSR / 4★ (banner rate4)</span>
                  <span className="text-sao-orange">{simulationBanner.rate4 || '—'} → sim {(bannerRates.ssr * 100).toFixed(2)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>SR / 3★ (banner rate3)</span>
                  <span>{simulationBanner.rate3 || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span>R / 2★ (banner rate2)</span>
                  <span>{simulationBanner.rate2 || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pull cost</span>
                  <span>{pullCost?.name} (~200/pull, 950×10)</span>
                </div>
                <div className="flex justify-between">
                  <span>Free Intervals Period</span>
                  <span>{simulationBanner.freeIntervalHours ? `${simulationBanner.freeIntervalHours}h` : 'Disabled'}</span>
                </div>
                {pity ? (
                  <div className="flex justify-between">
                    <span>Pity: {pity.heroName} in {pity.count}</span>
                    <span className="text-sao-green">E[pulls] ≈ {formatNum(Math.round(expectedPulls(parseRateString(simulationBanner.rate5)) || pity.count))}</span>
                  </div>
                ) : (
                  <div className="flex justify-between"><span>Pity</span><span>No hard pity on this banner</span></div>
                )}
              </div>

              {/* Rate-up heroes table */}
              {bannerHeroRates.length > 0 && (
                <div className="space-y-1.5 border-t border-[#1f2e46]/40 pt-4">
                  <span className="text-[10px] text-sao-blue font-bold uppercase tracking-wider block">⭐ RATE-UP HEROES ({bannerHeroRates.length})</span>
                  <div className="space-y-1 max-h-[150px] overflow-y-auto bg-[#060914]/80 p-3 border border-[#1f2e46] rounded font-mono text-[10px]">
                    {bannerHeroRates.slice(0, 30).map((p, i) => (
                      <div key={i} className="flex justify-between py-0.5 border-b border-[#1f2e46]/10">
                        <span className={p.isUp ? 'text-sao-gold font-bold' : 'text-slate-300'}>{p.isUp ? '▲ ' : ''}{p.hero ? p.hero.name : `#${p.cfgHeroId}`}</span>
                        <span className="text-slate-400">{p.displayRate}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Collapsible Drop Pools Inspector (NEW DETAILED FEATURE!) */}
              <div className="space-y-1.5 border-t border-[#1f2e46]/40 pt-4">
                <button
                  onClick={() => setShowDropPool(!showDropPool)}
                  className="w-full flex items-center justify-between px-3 py-1.5 bg-[#162235]/40 border border-[#1f2e46] rounded text-xs font-bold text-sao-blue hover:bg-[#162235]/60 transition-all"
                >
                  <span className="flex items-center gap-1.5">
                    <List className="h-3.5 w-3.5" /> 📊 DETAILED PROBABILITY POOL
                  </span>
                  <span>{showDropPool ? 'COLLAPSE' : 'EXPAND'}</span>
                </button>

                {showDropPool && (
                  <div className="space-y-1 max-h-[180px] overflow-y-auto bg-[#060914]/80 p-3 border border-[#1f2e46] rounded font-mono text-[10px]">
                    <div className="flex justify-between text-[9px] text-slate-500 border-b border-[#1f2e46]/30 pb-1 mb-1 font-bold uppercase">
                      <span>Reward Entity</span>
                      <span>Pull Rate</span>
                    </div>
                    {bannerPool.map((reward, index) => {
                      const col = reward.rank === 5 ? 'text-sao-red font-bold' : reward.rank === 4 ? 'text-sao-orange font-bold' : 'text-slate-300';
                      return (
                        <div key={index} className="flex justify-between py-0.5 border-b border-[#1f2e46]/10">
                          <span className={col}>{reward.name}</span>
                          <span className="text-slate-400">{reward.prob.toFixed(3)}%</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-[#162235]/20 border border-dashed border-[#1f2e46] p-8 rounded-lg text-center h-[350px] flex flex-col items-center justify-center">
              <Zap className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
              <h3 className="font-bold text-slate-300 text-sm">Initialize summoner channels</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
