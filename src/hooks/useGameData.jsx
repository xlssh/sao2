import React, { createContext, useContext, useState, useEffect } from 'react';

const GameDataContext = createContext(null);

const CONFIG_FILES = {
  heroes: 'cfg_hero.json',
  items: 'cfg_item.json',
  skillsActive: 'cfg_skill_active.json',
  skillsPassive: 'cfg_skill_passive.json',
  activities: 'cfg_activity.json',
  activityTemplates: 'cfg_activity_template.json',
  equipments: 'cfg_equipment.json',
  equipmentSuits: 'cfg_equipment_suit.json',
  smithyForges: 'cfg_smithy_forge.json',
  gachas: 'cfg_gacha.json',
  strategyHeroes: 'cfg_strategy_hero.json',
  strategyFlags: 'cfg_strategy_flag.json',
  strategyRatios: 'cfg_strategy_ratio.json',
  bosses: 'cfg_boss.json',
  quests: 'cfg_quest.json',
  questVitality: 'cfg_quest_vitality.json',
  homelandBuildings: 'cfg_homeland_building.json',
  homelandLevels: 'cfg_homeland_building_level.json',
  welfareCodes: 'cfg_welfare_code.json',
  pets: 'cfg_pet.json',
  petSteps: 'cfg_pet_step.json',
  vips: 'cfg_vip.json',
  shrines: 'cfg_shrine.json',
  shrineRelics: 'cfg_shrine_relic.json',
  trials: 'cfg_trial.json',
  exams: 'cfg_exam.json',
  mails: 'cfg_mail.json',
  guildTechs: 'cfg_guild_tech.json',
  guildDonates: 'cfg_guild_donate.json',
  monopolies: 'cfg_activity_monopoly.json',
  gearStars: 'cfg_gear_star.json',
  gearLevels: 'cfg_gear_level.json',
  shops: 'cfg_shop.json',
  gachaStores: 'cfg_gacha_store.json'
};

export function GameDataProvider({ children }) {
  const [data, setData] = useState({
    heroes: [],
    items: [],
    skillsActive: [],
    skillsPassive: [],
    activities: [],
    activityTemplates: [],
    equipments: [],
    equipmentSuits: [],
    smithyForges: [],
    gachas: [],
    strategyHeroes: [],
    strategyFlags: [],
    strategyRatios: [],
    bosses: [],
    quests: [],
    questVitality: [],
    homelandBuildings: [],
    homelandLevels: [],
    welfareCodes: [],
    pets: [],
    petSteps: [],
    vips: [],
    shrines: [],
    shrineRelics: [],
    trials: [],
    exams: [],
    mails: [],
    guildTechs: [],
    guildDonates: [],
    monopolies: [],
    gearStars: [],
    gearLevels: [],
    shops: [],
    gachaStores: []
  });
  
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadAllData() {
      const keys = Object.keys(CONFIG_FILES);
      const initialProgress = {};
      keys.forEach(k => { initialProgress[k] = 'pending'; });
      setProgress(initialProgress);

      try {
        const fetchPromises = keys.map(async (key) => {
          setProgress(prev => ({ ...prev, [key]: 'loading' }));
          
          // Fetch from the static /data folder using Vite's configured BASE_URL
          const baseUrl = import.meta.env.BASE_URL || '/';
          const response = await fetch(`${baseUrl}data/${CONFIG_FILES[key]}`);
          if (!response.ok) {
            throw new Error(`Failed to fetch ${CONFIG_FILES[key]} (Status: ${response.status})`);
          }
          
          const jsonData = await response.json();
          
          setData(prev => ({ ...prev, [key]: jsonData }));
          setProgress(prev => ({ ...prev, [key]: 'success' }));
          return { key, data: jsonData };
        });

        await Promise.all(fetchPromises);
        setLoading(false);
      } catch (err) {
        console.error('❌ Data loading failed:', err);
        setError(err.message);
        setLoading(false);
      }
    }

    loadAllData();
  }, []);

  return (
    <GameDataContext.Provider value={{ ...data, loading, progress, error }}>
      {children}
    </GameDataContext.Provider>
  );
}

export function useGameData() {
  const context = useContext(GameDataContext);
  if (!context) {
    throw new Error('useGameData must be used within a GameDataProvider');
  }
  return context;
}
