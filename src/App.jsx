import React, { useState } from 'react';
import { GameDataProvider, useGameData } from './hooks/useGameData';
import EventTimeline from './views/EventTimeline';
import HeroEncyclopedia from './views/HeroEncyclopedia';
import ItemIndex from './views/ItemIndex';
import SmithyForge from './views/SmithyForge';
import GachaTimeline from './views/GachaTimeline';
import GuildTech from './views/GuildTech';
import MonopolySim from './views/MonopolySim';
import GearRefinement from './views/GearRefinement';
import HomelandCalc from './views/HomelandCalc';
import MerchantShop from './views/MerchantShop';
import { 
  SynergyPlanner, FloorBosses, VitalityTracker, CompanionPets, 
  ChallengeTrials, CombatExams, SystemMailroom, VipPrivileges, 
  CoreRelics, GiftVault 
} from './views/DataLab';
import { 
  Calendar, Shield, Swords, Package, Hammer, Compass, Loader2, 
  Database, Users, CheckSquare, Gift, Heart, Star, Activity, Mail, Trophy, Award, ChevronDown, ChevronRight, Home, ShoppingBag 
} from 'lucide-react';

function AppContent() {
  const { loading, progress, error } = useGameData();
  const [activeTab, setActiveTab] = useState('events');

  // Sidebar collapsible section states
  const [openReference, setOpenReference] = useState(true);
  const [openLabs, setOpenLabs] = useState(true);
  const [openUtils, setOpenUtils] = useState(true);

  // Professional Minimalist Database Synchronization Loader
  if (loading) {
    const keys = Object.keys(progress || {});
    const loadedCount = keys.filter(k => progress[k] === 'success').length;
    const totalCount = keys.length || 1;
    const percent = Math.round((loadedCount / totalCount) * 100);

    return (
      <div className="fixed inset-0 bg-[#060914] flex flex-col items-center justify-center z-50 text-slate-100 px-4">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 className="h-6 w-6 text-sao-blue animate-spin" />
          <h1 className="text-lg font-bold tracking-wider uppercase text-slate-100">
            Syncing Database Configurations
          </h1>
        </div>
        
        <p className="text-xs text-slate-400 font-mono mb-6">
          Synchronizing static JSON tables ({percent}%)
        </p>

        {/* Minimal Progress Bar */}
        <div className="w-full max-w-sm bg-[#162235] border border-[#1f2e46] h-2 rounded-full overflow-hidden mb-8">
          <div 
            className="bg-sao-blue h-full rounded-full transition-all duration-300"
            style={{ width: `${percent}%` }}
          ></div>
        </div>

        {/* Modern File Matrix Loading Status */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-[10px] font-mono text-slate-500 max-w-sm w-full bg-[#162235]/20 border border-[#1f2e46]/40 p-4 rounded">
          {keys.map((key) => (
            <div key={key} className="flex justify-between items-center">
              <span className="uppercase text-[9px] text-slate-400">{key.replace(/([A-Z])/g, ' $1')}</span>
              <span className={
                progress[key] === 'success' 
                  ? 'text-sao-green font-bold' 
                  : 'text-sao-blue animate-pulse'
              }>
                {progress[key] === 'success' ? 'OK' : 'SYNCING'}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-[#060914] flex flex-col items-center justify-center z-50 text-slate-100 px-4">
        <div className="p-8 bg-red-950/30 border border-sao-red rounded max-w-md w-full text-center space-y-4">
          <h1 className="text-lg font-bold text-sao-red uppercase">Connection Timeout</h1>
          <p className="text-xs font-mono text-slate-400">
            Failed to download client-side game configurations. Please verify your asset path:
          </p>
          <div className="bg-[#0c1322] p-3 rounded text-left font-mono text-xs text-sao-red border border-sao-red/30">
            {error}
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="w-full py-2 bg-sao-red hover:bg-red-600 text-slate-100 text-xs font-bold transition-all border border-red-500 rounded"
          >
            Retry Connection
          </button>
        </div>
      </div>
    );
  }

  // Navigation Items configurations
  const refIndexItems = [
    { id: 'events', name: 'Event Timeline', icon: Calendar },
    { id: 'heroes', name: 'Hero Encyclopedia', icon: Shield },
    { id: 'items', name: 'Item Database', icon: Package },
    { id: 'smithy', name: 'Smithy & Equipment', icon: Hammer },
    { id: 'shop', name: 'Merchant Shop', icon: ShoppingBag },
    { id: 'pets', name: 'Companion Pets', icon: Heart }
  ];

  const dataminingLabItems = [
    { id: 'synergy', name: 'Synergy Planner', icon: Users },
    { id: 'gacha', name: 'Gacha Simulator', icon: Compass },
    { id: 'bosses', name: 'Floor Bosses', icon: Swords },
    { id: 'trials', name: 'Challenge Trials', icon: Trophy },
    { id: 'exams', name: 'Combat Exams', icon: Award },
    { id: 'shrine', name: 'Core Relics', icon: Activity },
    { id: 'guildtech', name: 'Guild Academy', icon: Award },
    { id: 'monopoly', name: 'Monopoly Board', icon: Compass },
    { id: 'gearstar', name: 'Gear Refinement', icon: Hammer },
    { id: 'homeland', name: 'Homeland Upgrades', icon: Home }
  ];

  const accountUtilItems = [
    { id: 'quests', name: 'Vitality Tracker', icon: CheckSquare },
    { id: 'mailbox', name: 'System Mailroom', icon: Mail },
    { id: 'vip', name: 'VIP Privileges', icon: Star },
    { id: 'welfare', name: 'Gift Code Vault', icon: Gift }
  ];

  const renderNavButton = (item) => {
    const Icon = item.icon;
    const isSelected = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => setActiveTab(item.id)}
        className={`w-full flex items-center gap-2.5 px-4 py-2 text-[11px] font-bold transition-all duration-150 rounded ${
          isSelected
            ? 'bg-[#162235] text-sao-blue border-l-2 border-sao-blue'
            : 'text-slate-400 hover:bg-[#162235]/30 hover:text-slate-200 border-l-2 border-transparent'
        }`}
      >
        <Icon className="h-3.5 w-3.5" />
        <span>{item.name}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#060914]">
      {/* Sleek Professional Dark Header */}
      <header className="bg-[#0c1322] border-b border-[#1f2e46] px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="bg-sao-blue/10 border border-sao-blue/30 p-2 rounded">
              <Swords className="h-5 w-5 text-sao-blue" />
            </div>
            <div>
              <h1 className="text-base font-bold tracking-wider text-slate-100 flex items-center gap-2">
                SAO II GAME DATABASE
              </h1>
              <p className="text-[10px] text-slate-400 font-mono">
                Static Wiki & Datamined Specifications Portal
              </p>
            </div>
          </div>

          {/* Clean system specifications tag */}
          <div className="flex items-center gap-4 bg-[#162235]/40 border border-[#1f2e46] px-4 py-1.5 rounded text-xs font-mono">
            <div>
              <span className="text-slate-500 text-[9px] uppercase mr-1">Data Version:</span>
              <span className="font-bold text-slate-300">2026.08.27</span>
            </div>
            <div className="h-4 w-[1px] bg-[#1f2e46]"></div>
            <div>
              <span className="text-slate-500 text-[9px] uppercase mr-1">Client:</span>
              <span className="font-bold text-sao-blue">EN_US</span>
            </div>
          </div>

        </div>
      </header>

      {/* Main Container Layout */}
      <div className="max-w-7xl w-full mx-auto px-6 py-6 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Sleek Professional Collapsible Sidebar (Left 3-columns) */}
        <nav className="lg:col-span-3 bg-[#0c1322]/60 p-3 rounded border border-[#1f2e46] sticky top-[100px] z-30 space-y-4">
          
          {/* SECTION 1: REFERENCE INDEX */}
          <div className="space-y-1">
            <button 
              onClick={() => setOpenReference(!openReference)}
              className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-300 uppercase tracking-wider font-mono"
            >
              <span>📚 Reference Index</span>
              {openReference ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
            {openReference && (
              <div className="space-y-0.5 pt-1">
                {refIndexItems.map(renderNavButton)}
              </div>
            )}
          </div>

          {/* SECTION 2: DATAMINING LABS */}
          <div className="space-y-1">
            <button 
              onClick={() => setOpenLabs(!openLabs)}
              className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-300 uppercase tracking-wider font-mono"
            >
              <span>🔬 Datamining Labs</span>
              {openLabs ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
            {openLabs && (
              <div className="space-y-0.5 pt-1">
                {dataminingLabItems.map(renderNavButton)}
              </div>
            )}
          </div>

          {/* SECTION 3: ACCOUNT UTILITIES */}
          <div className="space-y-1">
            <button 
              onClick={() => setOpenUtils(!openUtils)}
              className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-300 uppercase tracking-wider font-mono"
            >
              <span>💼 Account Utilities</span>
              {openUtils ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
            </button>
            {openUtils && (
              <div className="space-y-0.5 pt-1">
                {accountUtilItems.map(renderNavButton)}
              </div>
            )}
          </div>

        </nav>

        {/* Content View Slot (Right 9-columns) */}
        <main className="lg:col-span-9">
          {activeTab === 'events' && <EventTimeline />}
          {activeTab === 'heroes' && <HeroEncyclopedia />}
          {activeTab === 'items' && <ItemIndex />}
          {activeTab === 'smithy' && <SmithyForge />}
          {activeTab === 'gacha' && <GachaTimeline />}
          
          {/* Advanced Data Lab Sub-panels */}
          {activeTab === 'synergy' && <SynergyPlanner />}
          {activeTab === 'bosses' && <FloorBosses />}
          {activeTab === 'quests' && <VitalityTracker />}
          {activeTab === 'pets' && <CompanionPets />}
          {activeTab === 'trials' && <ChallengeTrials />}
          {activeTab === 'exams' && <CombatExams />}
          {activeTab === 'mailbox' && <SystemMailroom />}
          {activeTab === 'vip' && <VipPrivileges />}
          {activeTab === 'shrine' && <CoreRelics />}
          {activeTab === 'welfare' && <GiftVault />}

          {/* Newly Mapped Datamining Modules */}
          {activeTab === 'guildtech' && <GuildTech />}
          {activeTab === 'monopoly' && <MonopolySim />}
          {activeTab === 'gearstar' && <GearRefinement />}
          {activeTab === 'homeland' && <HomelandCalc />}
          {activeTab === 'shop' && <MerchantShop />}
        </main>

      </div>

      {/* Clean Professional Footer */}
      <footer className="bg-[#0c1322] border-t border-[#1f2e46] py-4 px-6 text-[10px] font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SAO II Game Database • Compiled from static game client assets.</span>
          <span>Unofficial player-made utility. All game textures, enums, and texts are property of their respective creators.</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <GameDataProvider>
      <AppContent />
    </GameDataProvider>
  );
}
