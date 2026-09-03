import React, { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useGameData } from '../hooks/useGameData';
import { Shield, Swords, Package, Hammer, Compass, Users, CheckSquare, Gift, Layers, Search, Copy, Check, Info, Sparkles, Heart, Activity, Star, Mail, Trophy, Award } from 'lucide-react';

const FLAG_NAMES = {
  1: 'Prophet',
  2: 'Mage',
  3: 'Guardian',
  4: 'Assassin',
  5: 'Knight',
  6: 'Swordsman',
  7: 'Rogue',
  8: 'Cleric'
};

const PET_QUALITY_STYLES = {
  2: { name: 'Uncommon', text: 'text-sao-green', border: 'border-sao-green/30', bg: 'bg-sao-green/5' },
  3: { name: 'Rare', text: 'text-sao-blue', border: 'border-sao-blue/30', bg: 'bg-sao-blue/5' },
  4: { name: 'Epic', text: 'text-sao-purple', border: 'border-sao-purple/30', bg: 'bg-sao-purple/5' },
  5: { name: 'Legendary', text: 'text-sao-orange', border: 'border-sao-orange/30', bg: 'bg-sao-orange/5' }
};

// 1. TEAM SYNERGY PLANNER (+ support ratios + draft buff shop)
export function SynergyPlanner() {
  const { heroes, strategyHeroes, strategyFlags, strategyRatios, strategyBuffs, loading, error } = useGameData();
  const [selectedTeam, setSelectedTeam] = useState([]);
  const [heroSearch, setHeroSearch] = useState('');
  const [showShop, setShowShop] = useState(false);

  const heroFlagsMap = useMemo(() => {
    if (!strategyHeroes) return {};
    const map = {};
    strategyHeroes.forEach(sh => {
      map[sh.cfgHeroId] = sh.flags || [];
    });
    return map;
  }, [strategyHeroes]);

  const teamHeroesList = useMemo(() => {
    if (!heroes) return [];
    return heroes.filter(h => {
      if (!h.name || h.name.includes('test') || h.name.includes('Monster')) return false;
      return h.name.toLowerCase().includes(heroSearch.toLowerCase());
    });
  }, [heroes, heroSearch]);

  const activeSynergies = useMemo(() => {
    if (!strategyFlags || selectedTeam.length === 0) return [];

    const flagCounts = {};
    selectedTeam.forEach(hero => {
      const flags = heroFlagsMap[hero.cfgHeroId] || [];
      flags.forEach(f => {
        flagCounts[f] = (flagCounts[f] || 0) + 1;
      });
    });

    const triggered = [];
    Object.keys(flagCounts).forEach(flagIdStr => {
      const flagId = parseInt(flagIdStr);
      const count = flagCounts[flagId];

      const matches = strategyFlags.filter(sf => sf.flag === flagId);
      
      matches.forEach(match => {
        const required = parseInt(match.triggerCount, 10) || 0;
        if (count >= required) {
          triggered.push({
            ...match,
            currentCount: count,
            required,
            className: FLAG_NAMES[flagId] || `Class ${flagId}`
          });
        }
      });
    });

    return triggered.sort((a, b) => b.required - a.required);
  }, [selectedTeam, strategyFlags, heroFlagsMap]);

  const handleToggleTeamHero = (hero) => {
    const exists = selectedTeam.some(h => h.cfgHeroId === hero.cfgHeroId);
    if (exists) {
      setSelectedTeam(prev => prev.filter(h => h.cfgHeroId !== hero.cfgHeroId));
    } else {
      if (selectedTeam.length >= 6) return;
      setSelectedTeam(prev => [...prev, hero]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-[#0c1322] border border-[#1f2e46] p-4 rounded-lg">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-4 flex justify-between">
            <span>Active Draft ({selectedTeam.length}/6)</span>
            {selectedTeam.length > 0 && (
              <button onClick={() => setSelectedTeam([])} className="text-xs text-sao-red hover:underline font-mono">
                Dismiss Team
              </button>
            )}
          </h3>

          <div className="grid grid-cols-6 gap-2 min-h-[90px] bg-[#060914] p-3 border border-[#1f2e46]/60 rounded">
            {selectedTeam.length === 0 ? (
              <div className="col-span-6 flex items-center justify-center text-xs text-slate-500 font-mono text-center">
                Select up to 6 combatants below to calculate real-time battlefield active synergies.
              </div>
            ) : (
              selectedTeam.map(hero => (
                <div 
                  key={hero.cfgHeroId}
                  onClick={() => handleToggleTeamHero(hero)}
                  className="p-1.5 border border-sao-blue/40 bg-sao-blue/5 rounded text-center cursor-pointer hover:border-sao-red hover:bg-sao-red/5 transition-all flex flex-col justify-between h-[80px]"
                >
                  <span className="text-[8px] font-mono text-slate-500 font-bold">#{hero.cfgHeroId}</span>
                  <span className="text-[10px] font-black text-slate-100 truncate block px-0.5">{hero.name}</span>
                  
                  <div className="flex justify-center gap-0.5 mt-1">
                    {(heroFlagsMap[hero.cfgHeroId] || []).map(f => (
                      <span 
                        key={f} 
                        title={FLAG_NAMES[f]} 
                        className="w-2.5 h-2.5 bg-sao-blue/20 border border-sao-blue/40 text-[7px] text-sao-blue flex items-center justify-center font-bold rounded-full font-mono"
                      >
                        {FLAG_NAMES[f]?.[0]}
                      </span>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-[#0c1322] border border-[#1f2e46] p-4 rounded-lg space-y-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Filter roster..."
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none"
            />
            <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 max-h-[350px] overflow-y-auto pr-1">
            {teamHeroesList.map(hero => {
              const isSelected = selectedTeam.some(h => h.cfgHeroId === hero.cfgHeroId);
              return (
                <div 
                  key={hero.cfgHeroId}
                  onClick={() => handleToggleTeamHero(hero)}
                  className={`p-2 border rounded text-center cursor-pointer transition-all ${
                    isSelected 
                      ? 'border-sao-blue bg-sao-blue/10 text-sao-blue' 
                      : 'border-[#1f2e46]/60 bg-[#060914]/40 hover:border-slate-500'
                  }`}
                >
                  <span className="text-[10px] font-bold block truncate">{hero.name}</span>
                  <span className="text-[8px] font-mono text-slate-500">
                    {FLAG_NAMES[heroFlagsMap[hero.cfgHeroId]?.[0]] || 'No Slot'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 space-y-4">
        <div className="bg-[#0c1322] border border-[#1f2e46] p-4 rounded-lg min-h-[400px] flex flex-col">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
            ⚡ ACTIVE SYNERGIES ({activeSynergies.length})
          </span>

          {(strategyRatios?.length > 0) && (
            <div className="mt-3 pt-3 border-t border-[#1f2e46]/50 text-[10px] font-mono text-slate-500">
              <span className="uppercase font-bold text-slate-400">Support conversion</span>
              <div className="mt-1 space-y-0.5 max-h-24 overflow-y-auto">
                {(strategyRatios || []).slice(0, 20).map((r) => (
                  <div key={r.cfgId} className="flex justify-between"><span>R{r.roundStage} · rank {r.rank}</span><span className="text-sao-green">×{r.ratio}</span></div>
                ))}
              </div>
            </div>
          )}
          <button onClick={() => setShowShop((s) => !s)} className="mt-3 w-full px-3 py-1.5 border border-[#1f2e46] rounded text-[10px] font-mono font-bold text-sao-orange hover:border-sao-orange/50">
            {showShop ? 'HIDE DRAFT BUFF SHOP' : `DRAFT BUFF SHOP (${strategyBuffs?.length || 0})`}
          </button>
          {showShop && (
            <div className="mt-2 space-y-1.5 max-h-56 overflow-y-auto">
              {(strategyBuffs || []).map((b) => (
                <div key={b.cfgId} className="p-2 bg-[#060914] border border-[#1f2e46] rounded text-[10px] font-mono">
                  <div className="flex justify-between"><span className="font-bold text-slate-200">{b.name}</span><span className="text-sao-orange">◈{b.price}</span></div>
                  <p className="text-slate-500 mt-0.5">{b.desc}</p>
                </div>
              ))}
            </div>
          )}

          {activeSynergies.length === 0 ? (
            <div className="flex-grow flex flex-col items-center justify-center text-center p-8 text-slate-500 font-mono text-xs">
              <Layers className="h-10 w-10 text-slate-600 mb-3" />
              No synergies currently triggered. Add multiple heroes sharing the same support class (e.g. Mage x2, Assassin x3) to unlock battle stat bonuses.
            </div>
          ) : (
            <div className="space-y-3 mt-4 overflow-y-auto max-h-[420px] pr-1">
              {activeSynergies.map((syn, idx) => (
                <div 
                  key={idx} 
                  className="p-3 bg-[#060914] border border-[#1f2e46] rounded flex flex-col gap-1.5"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black text-sao-blue uppercase tracking-wider">{syn.className} Synergy</span>
                    <span className="text-[10px] bg-sao-blue/10 border border-sao-blue/30 text-sao-blue font-bold px-2 py-0.5 rounded-full font-mono">
                      Tier {syn.required} (Have: {syn.currentCount})
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed font-mono">
                    {syn.desc}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 2. FLOOR BOSSES DIRECTORY
export function FloorBosses() {
  const { bosses } = useGameData();
  const [params] = useSearchParams();
  const [bossSearch, setBossSearch] = useState(params.get('floor') || '');
  const [bossTypeFilter, setBossTypeFilter] = useState('all');

  const filteredBosses = useMemo(() => {
    if (!bosses) return [];
    return bosses.filter(boss => {
      const matchesSearch = boss.cfgBossId.toString().includes(bossSearch) || 
                            `Floor ${boss.floor}`.toLowerCase().includes(bossSearch.toLowerCase());
      const matchesType = bossTypeFilter === 'all' || boss.type === parseInt(bossTypeFilter);
      return matchesSearch && matchesType;
    }).sort((a, b) => a.floor - b.floor);
  }, [bosses, bossSearch, bossTypeFilter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#0c1322]/50 border border-[#1f2e46] p-4 rounded-lg">
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search floor or boss code..."
            value={bossSearch}
            onChange={(e) => setBossSearch(e.target.value)}
            className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-sao-blue"
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </div>

        <select 
          value={bossTypeFilter}
          onChange={(e) => setBossTypeFilter(e.target.value)}
          className="w-full sm:w-48 bg-[#060914] border border-[#1f2e46] text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none"
        >
          <option value="all">Challenge Types: All</option>
          <option value="2">Personal Boss</option>
          <option value="4">Guild Boss</option>
          <option value="5">World Boss</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[550px] overflow-y-auto pr-1">
        {filteredBosses.map(boss => (
          <div 
            key={boss.cfgBossId}
            className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[10px] text-sao-blue font-bold font-mono uppercase">AINCRAD FLOOR {boss.floor}</span>
                <span className="text-[9px] text-slate-500 font-mono">ID #{boss.cfgBossId}</span>
              </div>

              <h4 className="text-sm font-black text-slate-200 mt-1 uppercase">Aincrad Gatekeeper Floor {boss.floor}</h4>

              <div className="grid grid-cols-2 gap-2 mt-3 text-[10px] font-mono text-slate-400">
                <div>Required LV: <span className="text-slate-200 font-bold">{boss.requireLevel}</span></div>
                <div>Combat Power: <span className="text-sao-orange font-bold">{boss.cp.toLocaleString()} CP</span></div>
                <div className="col-span-2 mt-1">Boss Max HP: <span className="text-sao-red font-bold">{boss.maxHp.toLocaleString()} HP</span></div>
              </div>
            </div>

            <div className="border-t border-[#1f2e46]/50 pt-2 flex justify-between items-center text-[10px] font-mono text-slate-500">
              <span>Entrance Cost Ticket ID {boss.costItemId}</span>
              <span className="text-slate-300 font-bold">{boss.costItemAmount} ticket(s)</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 3. VITALITY QUEST TRACKER
export function VitalityTracker() {
  const { questVitality } = useGameData();
  const [checkedQuests, setCheckedQuests] = useState({});

  const totalVitality = useMemo(() => {
    if (!questVitality) return 0;
    let score = 0;
    questVitality.forEach(q => {
      if (checkedQuests[q.cfgQuestMustId]) {
        score += q.vitality || 0;
      }
    });
    return Math.min(100, score);
  }, [questVitality, checkedQuests]);

  const handleToggleQuest = (id) => {
    setCheckedQuests(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-4">
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">DAILY MISSIONS BRIEFING</span>
        
        <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
          {questVitality && questVitality.map(quest => {
            const isChecked = !!checkedQuests[quest.cfgQuestMustId];
            const descText = (quest.desc || '').replace('{0}', quest.completeValue);

            return (
              <div 
                key={quest.cfgQuestMustId}
                onClick={() => handleToggleQuest(quest.cfgQuestMustId)}
                className={`p-3.5 border transition-all cursor-pointer flex justify-between items-center ${
                  isChecked 
                    ? 'border-sao-green bg-sao-green/5 text-slate-300' 
                    : 'border-[#1f2e46] bg-[#0c1322]/40 text-slate-400 hover:border-slate-500'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isChecked ? 'bg-sao-green' : 'bg-slate-700'}`}></span>
                    <h4 className="text-xs font-black text-slate-200 uppercase">{quest.name}</h4>
                  </div>
                  <p className="text-[10px] text-slate-500 font-mono pl-4">{descText}</p>
                </div>

                <div className="text-right font-mono flex items-center gap-4">
                  <div className="text-xs">
                    <span className="text-slate-500 text-[9px] uppercase block">LV MIN</span>
                    <span className="text-slate-300">{quest.minLevel}</span>
                  </div>
                  <div className="text-xs">
                    <span className="text-slate-500 text-[9px] uppercase block">VITALITY</span>
                    <span className="text-sao-blue font-bold">+{quest.vitality}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-5">
        <div className="bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg space-y-6 relative">
          <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
            📈 VITALITY CALCULATION STATUS
          </span>

          <div className="text-center py-6">
            <span className="text-slate-500 text-[10px] uppercase block tracking-wider font-mono">Current Vitality Index</span>
            <h3 className="text-5xl font-black text-sao-blue animate-pulse mt-2">{totalVitality} / 100</h3>
          </div>

          <div className="space-y-2">
            <div className="w-full bg-[#162235] border border-[#1f2e46] h-3 rounded-full overflow-hidden p-[1px]">
              <div 
                className="bg-sao-blue h-full rounded-full transition-all duration-300"
                style={{ width: `${totalVitality}%` }}
              ></div>
            </div>

            <div className="flex justify-between text-[9px] font-mono text-slate-500 px-1">
              <span>0</span>
              <span>30</span>
              <span>60</span>
              <span>90</span>
              <span>100</span>
            </div>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-[#1f2e46]/50 text-xs font-mono">
            {[
              { tier: 30, reward: 'Bronze Vitality Box' },
              { tier: 60, reward: 'Silver Vitality Box' },
              { tier: 90, reward: 'Gold Vitality Box' },
              { tier: 100, reward: 'Platinum Vitality Box' }
            ].map(tier => {
              const unlocked = totalVitality >= tier.tier;
              return (
                <div 
                  key={tier.tier}
                  className={`flex justify-between items-center p-2 rounded ${unlocked ? 'bg-sao-green/10 text-sao-green border border-sao-green/20' : 'bg-slate-900/30 text-slate-500 border border-transparent'}`}
                >
                  <span>Tier {tier.tier} Requirement</span>
                  <span className="font-bold">{unlocked ? 'UNLOCKED' : 'LOCKED'}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. COMPANION PETS DIRECTORY
export function CompanionPets() {
  const { pets, petSteps } = useGameData();
  const [routeParams] = useSearchParams();
  const [petSearch, setPetSearch] = useState(routeParams.get('q') || '');
  const [petQualityFilter, setPetQualityFilter] = useState('all');
  const [evoPetId, setEvoPetId] = useState(null);

  const filteredPets = useMemo(() => {
    if (!pets) return [];
    return pets.filter(p => {
      const matchesSearch = p.name.toLowerCase().includes(petSearch.toLowerCase());
      const matchesQuality = petQualityFilter === 'all' || p.quality === parseInt(petQualityFilter);
      return matchesSearch && matchesQuality;
    }).sort((a, b) => b.quality - a.quality);
  }, [pets, petSearch, petQualityFilter]);

  const evoSteps = useMemo(() => {
    if (evoPetId == null || !petSteps) return [];
    return petSteps.filter((s) => s.cfgPetId === evoPetId).sort((a, b) => a.step - b.step);
  }, [evoPetId, petSteps]);
  const evoPet = useMemo(() => (pets || []).find((p) => p.cfgPetId === evoPetId), [pets, evoPetId]);

  return (
    <div className="space-y-4">
      <div className="bg-[#0c1322]/50 border border-[#1f2e46] p-4 rounded-lg flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-64">
          <input 
            type="text" 
            placeholder="Search companion pets..."
            value={petSearch}
            onChange={(e) => setPetSearch(e.target.value)}
            className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none"
          />
          <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </div>

        <select 
          value={petQualityFilter}
          onChange={(e) => setPetQualityFilter(e.target.value)}
          className="bg-[#060914] border border-[#1f2e46] text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none"
        >
          <option value="all">Rarity: All</option>
          <option value="2">Uncommon (Green)</option>
          <option value="3">Rare (Blue)</option>
          <option value="4">Epic (Purple)</option>
          <option value="5">Legendary (Orange)</option>
        </select>
      </div>

      {evoPetId != null && (
        <div className="p-4 bg-[#0c1322] border border-sao-blue/30 rounded">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-200 uppercase">Evolution path — {evoPet?.name || `#${evoPetId}`} ({evoSteps.length} stages)</span>
            <button onClick={() => setEvoPetId(null)} className="text-[10px] font-mono text-slate-400 hover:text-slate-200 border border-[#1f2e46] px-2 py-0.5 rounded">Close</button>
          </div>
          <div className="space-y-1.5 max-h-[240px] overflow-y-auto pr-1">
            {evoSteps.map((s) => (
              <div key={s.recordId} className="flex justify-between gap-2 p-2 bg-[#060914] border border-[#1f2e46]/60 rounded font-mono text-[11px]">
                <span className="text-slate-300">Stage {s.step} · army #{s.cfgArmyId} · growth {s.minGrowth}-{s.maxGrowth}</span>
                <span className="text-slate-500 text-right">{(s.items || []).map((id, i) => `#${id}×${(s.itemAmounts || [])[i]}`).join(' · ')}</span>
              </div>
            ))}
            {evoSteps.length === 0 && <p className="text-[11px] font-mono text-slate-500">No evolution stages datamined for this pet.</p>}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1">
        {filteredPets.map(pet => {
          const qStyle = PET_QUALITY_STYLES[pet.quality] || { name: 'Common', text: 'text-slate-400', border: 'border-slate-800', bg: 'bg-slate-900/10' };
          const stageCount = (petSteps || []).filter((s) => s.cfgPetId === pet.cfgPetId).length;
          return (
            <div
              key={pet.cfgPetId}
              onClick={() => setEvoPetId(pet.cfgPetId)}
              className={`p-4 border rounded ${qStyle.bg} ${qStyle.border} flex flex-col justify-between h-[150px] cursor-pointer hover:border-sao-blue/50`}
            >
              <div>
                <div className="flex justify-between items-start">
                  <span className={`text-[8px] uppercase tracking-wider font-bold ${qStyle.text}`}>
                    {qStyle.name} Companion
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono font-bold">ID #{pet.cfgPetId}</span>
                </div>
                <h4 className="text-sm font-black text-slate-200 mt-1 uppercase">{pet.name}</h4>
              </div>

              <div className="border-t border-[#1f2e46]/40 pt-2 flex justify-between items-center text-[10px] font-mono text-slate-400 mt-2">
                <div>Level Cap: <span className="text-slate-200 font-bold">{pet.maxLevel}</span></div>
                <div>Max Growth: <span className="text-sao-blue font-bold">{pet.maxGrowth} pts</span></div>
              </div>
              <div className="text-[9px] font-mono text-sao-blue mt-1">{stageCount} evo stages — click for path →</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 5. CHALLENGE TRIALS DIRECTORY
export function ChallengeTrials() {
  const { trials } = useGameData();
  const [trialDifficultyFilter, setTrialDifficultyFilter] = useState('all');

  const filteredTrials = useMemo(() => {
    if (!trials) return [];
    return trials.filter(t => {
      return trialDifficultyFilter === 'all' || t.difficulty === parseInt(trialDifficultyFilter);
    }).sort((a, b) => a.cfgTrialId - b.cfgTrialId);
  }, [trials, trialDifficultyFilter]);

  return (
    <div className="space-y-4">
      <div className="bg-[#0c1322]/50 border border-[#1f2e46] p-4 rounded-lg flex justify-between items-center">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Swordsman Challenge Trials</h3>
        <select 
          value={trialDifficultyFilter} 
          onChange={(e) => setTrialDifficultyFilter(e.target.value)} 
          className="bg-[#060914] border border-[#1f2e46] text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none"
        >
          <option value="all">Difficulties: All</option>
          <option value="1">Difficulty 1</option>
          <option value="2">Difficulty 2</option>
          <option value="3">Difficulty 3</option>
          <option value="4">Difficulty 4</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[500px] overflow-y-auto pr-1 font-mono text-xs">
        {filteredTrials.map(trial => (
          <div 
            key={trial.cfgTrialId} 
            className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex flex-col justify-between gap-3"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] text-sao-blue font-bold uppercase block">Trial Stage #{trial.cfgTrialId}</span>
                <span className="text-slate-200 font-bold mt-1 block">Difficulty {trial.difficulty} - Sub {trial.subDifficulty}</span>
              </div>
              <span className="text-slate-500 text-[10px]">Required LV: {trial.requireLevel}</span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[10px] bg-[#060914]/50 p-2.5 rounded border border-[#1f2e46]/40 text-slate-400">
              <div>Stamina cost: <span className="text-slate-200 font-bold">{trial.stamina} pts</span></div>
              <div>Combat Power: <span className="text-sao-orange font-bold">{trial.cp.toLocaleString()} CP</span></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 6. COMBAT EXAMS DIRECTORY
export function CombatExams() {
  const { exams } = useGameData();
  const [routeParams] = useSearchParams();
  const [examSearch, setExamSearch] = useState(routeParams.get('q') || '');

  const filteredExams = useMemo(() => {
    if (!exams) return [];
    return exams.filter(e => {
      return e.recordId.toString().includes(examSearch) || 
             e.idx.toString().includes(examSearch);
    }).sort((a, b) => a.recordId - b.recordId);
  }, [exams, examSearch]);

  return (
    <div className="space-y-4">
      <div className="bg-[#0c1322]/50 border border-[#1f2e46] p-4 rounded-lg flex flex-col sm:flex-row gap-3 items-center justify-between">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Combat Exam Progression Stages</h3>
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Filter exam stages..." 
            value={examSearch} 
            onChange={(e) => setExamSearch(e.target.value)} 
            className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none" 
          />
          <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[500px] overflow-y-auto pr-1 font-mono text-xs">
        {filteredExams.map(exam => (
          <div 
            key={exam.recordId} 
            className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex flex-col justify-between gap-3"
          >
            <div className="flex justify-between">
              <span className="text-[9px] text-sao-orange font-bold uppercase">Exam Index #{exam.idx}</span>
              <span className="text-slate-500 text-[9px]">ID {exam.recordId}</span>
            </div>
            <div>
              <span className="text-slate-300 font-bold block">Stage Difficulty: {exam.difficulty}</span>
              <span className="text-[10px] text-slate-500 block mt-1">Recommended Power: <span className="text-sao-blue font-bold">{exam.cp.toLocaleString()} CP</span></span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// 7. SYSTEM MAILROOM ARCHIVE
export function SystemMailroom() {
  const { mails } = useGameData();
  const [routeParams] = useSearchParams();
  const [mailSearch, setMailSearch] = useState(routeParams.get('q') || '');

  const filteredMails = useMemo(() => {
    if (!mails) return [];
    return mails.filter(m => {
      return m.subject.toLowerCase().includes(mailSearch.toLowerCase()) || 
             m.content.toLowerCase().includes(mailSearch.toLowerCase());
    });
  }, [mails, mailSearch]);

  return (
    <div className="space-y-4">
      <div className="bg-[#0c1322]/50 border border-[#1f2e46] p-4 rounded-lg flex flex-col sm:flex-row gap-3 items-center justify-between">
        <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">System Automated Mail Templates</h3>
        <div className="relative w-full sm:w-64">
          <input 
            type="text" 
            placeholder="Search templates..." 
            value={mailSearch} 
            onChange={(e) => setMailSearch(e.target.value)} 
            className="w-full bg-[#060914] border border-[#1f2e46] rounded pl-10 pr-4 py-1.5 text-xs text-slate-100 focus:outline-none" 
          />
          <Search className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-slate-500" />
        </div>
      </div>

      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
        {filteredMails.map(mail => (
          <div key={mail.cfgMailId} className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded space-y-3">
            <div className="flex justify-between items-center border-b border-[#1f2e46]/40 pb-2 text-xs font-mono">
              <div>
                <span className="text-slate-500 text-[9px] uppercase block">SENDER</span>
                <span className="text-sao-blue font-bold">{mail.sender}</span>
              </div>
              <div>
                <span className="text-slate-500 text-[9px] uppercase block">SUBJECT</span>
                <span className="text-slate-200 font-black uppercase">{mail.subject}</span>
              </div>
              <span className="text-[9px] text-slate-500">ID #{mail.cfgMailId}</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-mono whitespace-pre-line bg-[#060914]/40 p-3 rounded border border-[#1f2e46]/20">
              {mail.content}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// 8. VIP PRIVILEGES SELECTOR (+ full unlock matrix from cfg_vip_privilege)
export function VipPrivileges() {
  const { vips, vipPrivileges } = useGameData();
  const [selectedVipLevel, setSelectedVipLevel] = useState(0);

  const vipDetails = useMemo(() => {
    if (!vips) return null;
    return vips.find(v => v.vipLevel === selectedVipLevel) || vips[0];
  }, [vips, selectedVipLevel]);

  const privilegeRows = useMemo(() => {
    if (!vipPrivileges || !vipDetails) return [];
    return vipPrivileges.map((p) => {
      const raw = vipDetails[p.keyName];
      const display = typeof raw === 'boolean' ? (raw ? 'YES' : '—') : (raw ?? '—');
      let desc = p.desc || p.keyName;
      try { desc = desc.replace('{0}', display); } catch { /* keep template */ }
      return { ...p, display, desc };
    });
  }, [vipPrivileges, vipDetails]);

  return (
    <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-6 space-y-6 bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">VIP Level Selector</h3>
          <span className="text-2xl font-black text-sao-orange font-mono animate-pulse">VIP {selectedVipLevel}</span>
        </div>

        <div className="space-y-2">
          <input 
            type="range" 
            min="0" 
            max="13" 
            value={selectedVipLevel} 
            onChange={(e) => setSelectedVipLevel(parseInt(e.target.value))}
            className="w-full h-2 bg-[#162235] border border-[#1f2e46] rounded-lg cursor-pointer accent-sao-orange" 
          />
          <div className="flex justify-between text-[10px] font-mono text-slate-500">
            <span>VIP 0</span>
            <span>VIP 5</span>
            <span>VIP 10</span>
            <span>VIP 13</span>
          </div>
        </div>

        {vipDetails && (
          <div className="space-y-4 text-xs font-mono pt-4 border-t border-[#1f2e46]/40">
            <div className="flex justify-between py-1 border-b border-[#1f2e46]/30">
              <span className="text-slate-500 uppercase text-[10px]">Required VIP Exp</span>
              <span className="text-slate-200 font-bold">{vipDetails.vipExp.toLocaleString()} pts</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#1f2e46]/30">
              <span className="text-slate-500 uppercase text-[10px]">Daily Stamina Buy limit</span>
              <span className="text-sao-blue font-bold">{vipDetails.staminaBuyCount} times</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#1f2e46]/30">
              <span className="text-slate-500 uppercase text-[10px]">Personal Boss daily entries</span>
              <span className="text-sao-blue font-bold">{vipDetails.personalBossCount} slots</span>
            </div>
            <div className="flex justify-between py-1 border-b border-[#1f2e46]/30">
              <span className="text-slate-500 uppercase text-[10px]">Bounty Free Instant Submit</span>
              <span className={vipDetails.bountyFreeSubmitEnable ? 'text-sao-green font-bold' : 'text-slate-500'}>
                {vipDetails.bountyFreeSubmitEnable ? 'UNLOCKED' : 'LOCKED'}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-6 bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg flex flex-col justify-between">
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
          💎 PREMIUM UPGRADE REDUCTIONS
        </span>

        {vipDetails ? (
          <div className="space-y-4 font-mono text-xs mt-4 flex-grow justify-center flex flex-col">
            <div className="p-3 bg-[#060914] rounded border border-[#1f2e46] flex justify-between items-center">
              <div>
                <span className="text-slate-500 text-[10px] block uppercase">Talent Clear Discount</span>
                <span className="text-xs text-slate-300 mt-1 block">Reroll cost factor multiplier</span>
              </div>
              <span className="text-base font-black text-sao-green">x{vipDetails.talentClearDiscount}</span>
            </div>

            <div className="p-3 bg-[#060914] rounded border border-[#1f2e46] flex justify-between items-center">
              <div>
                <span className="text-slate-500 text-[10px] block uppercase">Guild Tech reset Discount</span>
                <span className="text-xs text-slate-300 mt-1 block">Reset cost factor multiplier</span>
              </div>
              <span className="text-base font-black text-sao-green">x{vipDetails.guildTechClearDiscount}</span>
            </div>

            <div className="p-3 bg-[#060914] rounded border border-[#1f2e46] flex justify-between items-center">
              <div>
                <span className="text-slate-500 text-[10px] block uppercase">Guild Creation permission</span>
                <span className="text-xs text-slate-300 mt-1 block">Permission to establish coalition</span>
              </div>
              <span className={`text-xs font-black ${vipDetails.guildCreateEnable ? 'text-sao-green' : 'text-slate-500'}`}>
                {vipDetails.guildCreateEnable ? 'ALLOWED' : 'RESTRICTED'}
              </span>
            </div>
          </div>
        ) : (
          <div className="text-center text-slate-500">Select VIP Tier.</div>
        )}
      </div>
    </div>
    {privilegeRows.length > 0 && (
      <div className="bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg">
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pb-3 border-b border-[#1f2e46]/50">
          📜 FULL UNLOCK MATRIX — VIP {selectedVipLevel} ({privilegeRows.length} privileges)
        </span>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 mt-3 max-h-[320px] overflow-y-auto pr-1">
          {privilegeRows.map((p) => (
            <div key={p.id} className="flex justify-between gap-2 p-2 bg-[#060914] border border-[#1f2e46]/60 rounded font-mono text-[11px]">
              <span className="text-slate-400">{p.desc}</span>
              <span className={`shrink-0 font-bold ${p.display === '—' ? 'text-slate-600' : 'text-sao-blue'}`}>{p.display}</span>
            </div>
          ))}
        </div>
      </div>
    )}
    </div>
  );
}

// 9. CORE RELICS INDEX (+ dig odds from cfg_shrine_dig)
export function CoreRelics() {
  const { shrines, shrineRelics, shrineDigs, items } = useGameData();
  const [selectedCoreId, setSelectedCoreId] = useState(1);
  const [showDig, setShowDig] = useState(false);
  const [digQuality, setDigQuality] = useState('all');

  const currentCoreRelics = useMemo(() => {
    if (!shrineRelics) return [];
    return shrineRelics.filter(r => r.cfgShrineId === selectedCoreId);
  }, [shrineRelics, selectedCoreId]);

  const currentCoreDetails = useMemo(() => {
    if (!shrines) return null;
    return shrines.find(s => s.cfgShrineId === selectedCoreId) || shrines[0];
  }, [shrines, selectedCoreId]);

  const itemName = useMemo(() => {
    const m = {};
    (items || []).forEach((i) => { m[i.cfgItemId] = i.name; });
    return (id) => m[id] || `#${id}`;
  }, [items]);

  const digRows = useMemo(() => {
    const rows = (shrineDigs || []).filter((d) => digQuality === 'all' || String(d.quality) === digQuality);
    const total = rows.reduce((a, r) => a + (r.weight || 0), 0) || 1;
    return { rows: rows.slice(0, 120), total };
  }, [shrineDigs, digQuality]);

  return (
    <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-4 space-y-2">
        <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block pl-2">RELIC CORE MODULES</span>
        {[
          { id: 1, name: 'Battle Core', desc: 'Attack stat multiplier relics' },
          { id: 2, name: 'Healing Core', desc: 'HP / Regen stat multiplier relics' },
          { id: 3, name: 'Defense Core', desc: 'Resist / Block stat multiplier relics' }
        ].map(core => (
          <div 
            key={core.id} 
            onClick={() => setSelectedCoreId(core.id)} 
            className={`p-4 border rounded cursor-pointer transition-all duration-200 ${selectedCoreId === core.id ? 'border-sao-blue bg-sao-blue/5 shadow-sao-glow' : 'border-[#1f2e46]/60 bg-[#0c1322]/40 hover:border-slate-500'}`}
          >
            <h4 className="text-xs font-black text-slate-200 uppercase">{core.name}</h4>
            <p className="text-[10px] text-slate-500 font-mono mt-1">{core.desc}</p>
          </div>
        ))}
      </div>

      <div className="lg:col-span-8 bg-[#0c1322] border border-[#1f2e46] p-5 rounded-lg space-y-6">
        <div className="border-b border-[#1f2e46]/50 pb-3">
          <span className="text-[9px] text-sao-blue font-bold tracking-widest block uppercase">ACTIVE CORE SPECIFICATIONS</span>
          <h3 className="text-sm font-black text-slate-200 mt-1 uppercase">{currentCoreDetails ? currentCoreDetails.name : 'Battle Core Relics'}</h3>
        </div>

        <div className="space-y-3 max-h-[350px] overflow-y-auto pr-1 font-mono text-xs">
          {currentCoreRelics.length === 0 ? (
            <div className="text-center text-slate-500 p-8 text-xs font-mono">No relics mapped to this core slot.</div>
          ) : (
            currentCoreRelics.map(relic => (
              <div key={relic.cfgShrineRelicId} className="p-3 bg-[#060914] border border-[#1f2e46]/60 rounded flex justify-between items-center">
                <div>
                  <span className="text-[10px] text-sao-blue font-bold">Slot {relic.part}: {relic.desc}</span>
                  <span className="text-[9px] text-slate-500 block mt-1">Required Item ID #{relic.cfgItemId}</span>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <div>Growth Offset: <span className="text-slate-200 font-bold">+{relic.attrs[1] || relic.attrs[3] || relic.attrs[0] || 50} pts</span></div>
                  <div>Level Increment: <span className="text-sao-green font-bold">+{relic.growths[1] || relic.growths[3] || relic.growths[0] || 50} pts / lvl</span></div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
    <div className="bg-[#0c1322] border border-[#1f2e46] p-4 rounded-lg">
      <button onClick={() => setShowDig((s) => !s)} className="w-full flex items-center justify-between text-xs font-bold text-slate-200 uppercase">
        <span>⛏ Relic dig odds ({shrineDigs?.length || 0} outcomes)</span>
        <span className="text-sao-blue font-mono text-[10px]">{showDig ? 'COLLAPSE' : 'EXPAND'}</span>
      </button>
      {showDig && (
        <div className="mt-3 space-y-2">
          <select value={digQuality} onChange={(e) => setDigQuality(e.target.value)} className="bg-[#060914] border border-[#1f2e46] text-slate-300 text-xs rounded px-2 py-1" aria-label="Dig quality filter">
            <option value="all">All qualities</option>
            <option value="1">Q1</option><option value="2">Q2</option><option value="3">Q3</option><option value="4">Q4</option><option value="5">Q5</option>
          </select>
          <div className="space-y-1 max-h-[260px] overflow-y-auto pr-1 font-mono text-[11px]">
            {digRows.rows.map((d) => (
              <div key={d.cfgShrineDigId} className="flex justify-between border-b border-[#1f2e46]/30 py-0.5">
                <span className="text-slate-400">Q{d.quality} · {itemName((d.items || [])[0])}×{(d.itemAmounts || [])[0]} · hall Lv {d.minBuildLevel}-{d.maxBuildLevel}</span>
                <span className="text-sao-blue">{(((d.weight || 0) / digRows.total) * 100).toFixed(2)}%</span>
              </div>
            ))}
          </div>
          <p className="text-[10px] font-mono text-slate-600">Relic upgrade cost rule: (level−1)×2 attempts + (quality+2)×(level−1) materials per client formula.</p>
        </div>
      )}
    </div>
    </div>
  );
}

// 10. WELFARE GIFT VAULT
export function GiftVault() {
  const { welfareCodes } = useGameData();
  const [copiedCode, setCopiedCode] = useState('');

  const handleCopyCode = async (code) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(code);
      } else {
        const ta = document.createElement('textarea');
        ta.value = code;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
    } catch {
      // Clipboard unavailable (permissions / insecure context) — code stays selectable.
    }
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="bg-[#0c1322]/50 border border-[#1f2e46] p-5 rounded-lg">
        <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider mb-2">Gift Codes Vault</h3>
        <p className="text-xs text-slate-500 leading-relaxed font-mono">
          The following redemption promo codes have been datamined directly from the client configuration schemas. You can copy and redeem these inside the game's Welfare settings to claim free Diamonds, Cor, and Recruit Tickets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {welfareCodes && welfareCodes.map(promo => (
          <div key={promo.code} className="p-4 bg-[#0c1322] border border-[#1f2e46] rounded flex justify-between items-center font-mono">
            <div>
              <span className="text-[10px] text-slate-500 block">REDEEM CODE</span>
              <span className="text-sm font-bold text-slate-200 select-all">{promo.code}</span>
            </div>

            <button 
              onClick={() => handleCopyCode(promo.code)} 
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-bold transition-all border ${
                copiedCode === promo.code 
                  ? 'bg-sao-green/20 border-sao-green text-sao-green' 
                  : 'bg-sao-blue/10 border-sao-blue/50 text-sao-blue hover:bg-sao-blue/30'
              }`}
            >
              {copiedCode === promo.code ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Code</span>
                </>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
