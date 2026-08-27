import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Shield, Zap, Search, Eye, Filter, HelpCircle, Star, Heart } from 'lucide-react';

const ELEMENTS = {
  1: { name: 'Earth', color: 'text-amber-500 bg-amber-500/10 border-amber-500/30' },
  2: { name: 'Water', color: 'text-sao-blue bg-sao-blue/10 border-sao-blue/30' },
  3: { name: 'Fire', color: 'text-sao-red bg-sao-red/10 border-sao-red/30' },
  4: { name: 'Wind', color: 'text-sao-green bg-sao-green/10 border-sao-green/30' }
};

const JOBS = {
  1: 'Swordsman (DPS)',
  2: 'Guardian (Tank)',
  3: 'Rogue (Assault)',
  4: 'Cleric (Healer)'
};

export default function HeroEncyclopedia() {
  const { heroes, skillsActive, skillsPassive, loading, error } = useGameData();

  const [search, setSearch] = useState('');
  const [selectedElement, setSelectedElement] = useState('all');
  const [selectedJob, setSelectedJob] = useState('all');
  const [selectedRank, setSelectedRank] = useState('all');
  const [selectedHero, setSelectedHero] = useState(null);
  const [skillLevel, setSkillLevel] = useState(1);
  const [activeSkillTab, setActiveSkillTab] = useState(0); // 0, 1, 2 = Active skills; 3 = Passive

  // Filter heroes
  const filteredHeroes = useMemo(() => {
    if (!heroes) return [];
    return heroes.filter(hero => {
      // Hide test/dummy heroes with no valid name
      if (!hero.name || hero.name.includes('test') || hero.name.includes('Monster')) return false;

      const matchesSearch = hero.name.toLowerCase().includes(search.toLowerCase()) || 
                            hero.brief.toLowerCase().includes(search.toLowerCase());
      const matchesElement = selectedElement === 'all' || hero.elemType === parseInt(selectedElement);
      const matchesJob = selectedJob === 'all' || hero.job === parseInt(selectedJob);
      const matchesRank = selectedRank === 'all' || hero.rank === parseInt(selectedRank);

      return matchesSearch && matchesElement && matchesJob && matchesRank;
    });
  }, [heroes, search, selectedElement, selectedJob, selectedRank]);

  // Set the first hero as selected if none is selected
  React.useEffect(() => {
    if (filteredHeroes.length > 0 && !selectedHero) {
      setSelectedHero(filteredHeroes[0]);
    }
  }, [filteredHeroes, selectedHero]);

  // Look up current skills for selected hero
  const heroSkills = useMemo(() => {
    if (!selectedHero || !skillsActive || !skillsPassive) return { active: [], passives: [] };

    const active = (selectedHero.skills || []).map(id => {
      return skillsActive.find(s => s.cfgSkillActiveId === id);
    }).filter(Boolean);

    const passives = (selectedHero.passives || []).map(id => {
      return skillsPassive.find(s => s.cfgSkillPassiveId === id);
    }).filter(Boolean);

    return { active, passives };
  }, [selectedHero, skillsActive, skillsPassive]);

  // Skill description formula parsing
  const parseDescription = (desc, params, levelParams, level) => {
    if (!desc) return 'No specification code registered.';
    let result = desc;
    
    const paramsList = params || [];
    const levelParamsList = levelParams || [];

    for (let i = 0; i < paramsList.length; i++) {
      const base = paramsList[i] || 0;
      const scale = levelParamsList[i] || 0;
      // Formula: base + (level - 1) * scale
      const val = base + (level - 1) * scale;
      // Precision format
      const formattedVal = Number(val.toFixed(2)).toString();
      result = result.replace(`{${i}}`, `<span class="text-sao-blue font-black underline decoration-dashed">${formattedVal}</span>`);
    }
    return result;
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ SYNCING INTEGRATED HERO ARCHIVE...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to pull hero matrix: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Immersive HUD Filter panel */}
      <div className="bg-sao-slate/40 border border-sao-border p-4 rounded-lg flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-64">
          <input 
            type="text"
            placeholder="Search swordsman or role..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-sao-dark border border-sao-border rounded pl-10 pr-4 py-1.5 text-sm text-slate-100 focus:outline-none focus:border-sao-blue focus:shadow-sao-glow"
          />
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
        </div>

        <div className="flex flex-wrap gap-3 w-full md:w-auto items-center">
          {/* Element Filter */}
          <select 
            value={selectedElement}
            onChange={(e) => setSelectedElement(e.target.value)}
            className="bg-sao-dark border border-sao-border text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-sao-blue"
          >
            <option value="all">Elements: All</option>
            <option value="1">Earth</option>
            <option value="2">Water</option>
            <option value="3">Fire</option>
            <option value="4">Wind</option>
          </select>

          {/* Job Filter */}
          <select 
            value={selectedJob}
            onChange={(e) => setSelectedJob(e.target.value)}
            className="bg-sao-dark border border-sao-border text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-sao-blue"
          >
            <option value="all">Jobs: All</option>
            <option value="1">Swordsman (DPS)</option>
            <option value="2">Guardian (Tank)</option>
            <option value="3">Rogue (Assault)</option>
            <option value="4">Cleric (Healer)</option>
          </select>

          {/* Rarity/Rank Filter */}
          <select 
            value={selectedRank}
            onChange={(e) => setSelectedRank(e.target.value)}
            className="bg-sao-dark border border-sao-border text-slate-300 text-xs rounded px-3 py-1.5 focus:outline-none focus:border-sao-blue"
          >
            <option value="all">Rarity: All</option>
            <option value="2">⭐⭐ Rarity</option>
            <option value="3">⭐⭐⭐ Rarity</option>
            <option value="4">⭐⭐⭐⭐ (SSR)</option>
          </select>

          <span className="text-[10px] text-slate-500 font-mono">
            {filteredHeroes.length} records mapped
          </span>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Heroes Grid (Left 7-columns) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredHeroes.map(hero => {
              const elem = ELEMENTS[hero.elemType];
              return (
                <div 
                  key={hero.cfgHeroId}
                  onClick={() => {
                    setSelectedHero(hero);
                    setSkillLevel(1);
                    setActiveSkillTab(0);
                  }}
                  className={`relative p-3 rounded bg-sao-slate/30 border transition-all duration-300 cursor-pointer flex flex-col justify-between h-[120px] ${
                    selectedHero?.cfgHeroId === hero.cfgHeroId
                      ? 'border-sao-blue bg-sao-slate/70 shadow-sao-glow scale-[1.02]'
                      : 'border-sao-border hover:border-sao-blue/40 hover:bg-sao-slate/50'
                  } sao-clip-poly`}
                >
                  <div className="space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="text-[9px] font-black text-slate-400 font-mono">ID: {hero.cfgHeroId}</span>
                      {elem && (
                        <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-black border ${elem.color}`}>
                          {elem.name}
                        </span>
                      )}
                    </div>
                    <h4 className="font-black text-slate-100 text-xs line-clamp-1 mt-1">
                      {hero.name}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-mono line-clamp-1 mt-0.5">
                      {hero.brief}
                    </p>
                  </div>

                  <div className="flex justify-between items-center mt-2 border-t border-sao-border/30 pt-2">
                    <span className="text-[9px] text-sao-blue font-bold tracking-wider font-mono">
                      {JOBS[hero.job] || 'Swordsman'}
                    </span>
                    <div className="flex gap-0.5">
                      {Array.from({ length: hero.rank }).map((_, i) => (
                        <Star key={i} className="h-2.5 w-2.5 fill-sao-gold text-sao-gold" />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Hero Detail Panel (Right 5-columns) */}
        <div className="lg:col-span-6">
          {selectedHero ? (
            <div className="bg-sao-slate/70 border border-sao-blue/40 p-6 rounded-lg shadow-sao-glow space-y-6 relative hologram-grid">
              
              {/* Card Header */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-sao-blue/30 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    {ELEMENTS[selectedHero.elemType] && (
                      <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-black border ${ELEMENTS[selectedHero.elemType].color}`}>
                        {ELEMENTS[selectedHero.elemType].name}
                      </span>
                    )}
                    <span className="text-xs text-slate-400 font-mono">{JOBS[selectedHero.job]}</span>
                  </div>
                  <h3 className="text-xl font-black text-slate-100 mt-1">{selectedHero.name}</h3>
                </div>

                <div className="flex flex-col items-start md:items-end gap-1">
                  <div className="flex gap-1">
                    {Array.from({ length: selectedHero.rank }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-sao-gold text-sao-gold" />
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Index ID: {selectedHero.cfgHeroId}</span>
                </div>
              </div>

              {/* Bio & Brief */}
              <div className="space-y-1">
                <span className="text-[10px] uppercase font-bold text-sao-blue tracking-widest">TACTICAL ANALYSIS STATUS</span>
                <p className="text-xs font-mono text-slate-300 bg-sao-dark/40 border border-sao-border p-3 rounded">
                  {selectedHero.brief || 'No system data logged.'}
                </p>
              </div>

              {/* Skills Tab Engine */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-sao-blue uppercase tracking-wider">SWORD SKILL SLOTS</span>
                  {/* Skill level selector slider */}
                  <div className="flex items-center gap-3 bg-sao-dark border border-sao-border px-3 py-1 rounded">
                    <span className="text-[10px] font-bold text-slate-400 font-mono uppercase">Level Slider</span>
                    <input 
                      type="range" 
                      min="1" 
                      max="5" 
                      value={skillLevel}
                      onChange={(e) => setSkillLevel(parseInt(e.target.value))}
                      className="w-20 accent-sao-blue cursor-pointer h-1 bg-sao-border rounded-lg"
                    />
                    <span className="text-xs font-black text-sao-blue font-mono">Lv. {skillLevel}</span>
                  </div>
                </div>

                {/* Skill Slots Navigation */}
                <div className="grid grid-cols-4 gap-2">
                  {heroSkills.active.map((skill, index) => (
                    <button
                      key={skill.cfgSkillActiveId}
                      onClick={() => setActiveSkillTab(index)}
                      className={`p-2 border rounded text-center transition-all duration-300 ${
                        activeSkillTab === index
                          ? 'border-sao-blue bg-sao-slate/80 text-sao-blue shadow-sao-glow'
                          : 'border-sao-border text-slate-400 hover:border-sao-blue/30 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-[10px] font-black uppercase">Skill {index + 1}</div>
                      <div className="text-[8px] mt-0.5 font-mono text-slate-500 truncate">{skill.name}</div>
                    </button>
                  ))}
                  {heroSkills.passives.map((passive, index) => (
                    <button
                      key={passive.cfgSkillPassiveId}
                      onClick={() => setActiveSkillTab(3)}
                      className={`p-2 border rounded text-center transition-all duration-300 ${
                        activeSkillTab === 3
                          ? 'border-sao-blue bg-sao-slate/80 text-sao-blue shadow-sao-glow'
                          : 'border-sao-border text-slate-400 hover:border-sao-blue/30 hover:text-slate-200'
                      }`}
                    >
                      <div className="text-[10px] font-black uppercase">Passive</div>
                      <div className="text-[8px] mt-0.5 font-mono text-slate-500 truncate">{passive.name}</div>
                    </button>
                  ))}
                </div>

                {/* Render Selected Tab Skill Description */}
                <div className="bg-sao-dark/40 border border-sao-border p-4 rounded min-h-[120px] space-y-2">
                  {activeSkillTab < 3 && heroSkills.active[activeSkillTab] && (
                    <>
                      <div className="flex items-center justify-between border-b border-sao-border/50 pb-2 mb-2">
                        <span className="font-bold text-slate-200 text-xs">{heroSkills.active[activeSkillTab].name}</span>
                        <span className="text-[9px] font-mono text-slate-500 uppercase">
                          Cooldown: {heroSkills.active[activeSkillTab].castCD || 'Instant'} | Cost Morale: {heroSkills.active[activeSkillTab].costMorale || '0'}
                        </span>
                      </div>
                      <p 
                        className="text-xs text-slate-300 font-mono leading-relaxed"
                        dangerouslySetInnerHTML={{
                          __html: parseDescription(
                            heroSkills.active[activeSkillTab].desc,
                            heroSkills.active[activeSkillTab].descParams,
                            heroSkills.active[activeSkillTab].descLevelParams,
                            skillLevel
                          )
                        }}
                      />
                    </>
                  )}

                  {activeSkillTab === 3 && heroSkills.passives[0] && (
                    <>
                      <div className="flex items-center justify-between border-b border-sao-border/50 pb-2 mb-2">
                        <span className="font-bold text-slate-200 text-xs">{heroSkills.passives[0].name}</span>
                        <span className="text-[9px] font-mono text-slate-500 uppercase">PASSIVE SLOT</span>
                      </div>
                      <p className="text-xs text-slate-300 font-mono leading-relaxed">
                        {heroSkills.passives[0].desc || 'No static passive coordinates logged.'}
                      </p>
                    </>
                  )}
                </div>
              </div>

              {/* Provenance and Decompose Specifications */}
              <div className="grid grid-cols-2 gap-3 bg-sao-dark/60 border border-sao-border p-3 rounded text-xs font-mono">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Provenance coordinates</span>
                  <span className="text-slate-300">{selectedHero.provenance || 'Operation Gacha Recruitment'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase">Composite Requirements</span>
                  <span className="text-slate-300">
                    {selectedHero.composite || 30} shards to craft | Decomposes to {selectedHero.decompose || 5} shards
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-sao-slate/20 border border-dashed border-sao-border p-8 rounded-lg text-center h-[350px] flex flex-col items-center justify-center">
              <Zap className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
              <h3 className="font-bold text-slate-300 text-sm">Select Swordsman Node</h3>
              <p className="text-xs text-slate-500 max-w-[200px] mt-2">
                Choose any swordsman profile from the tactical directory on the left to initialize virtual skill calculators.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
