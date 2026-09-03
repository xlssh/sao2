import React, { Suspense, lazy, useState } from 'react';
import { HashRouter, Routes, Route, NavLink, Navigate, useParams, useSearchParams } from 'react-router-dom';
import { GameDataProvider, useGameData } from './hooks/useGameData';
import { ErrorBoundary, LoadingSkeleton } from './components/ErrorBoundary';
import ScopeGate from './components/ScopeGate';
import GlobalSearch from './components/GlobalSearch';
import {
  Calendar, Shield, Swords, Package, Hammer, Compass, Loader2,
  Users, CheckSquare, Gift, Heart, Star, Activity, Mail, Trophy, Award,
  ChevronDown, ChevronRight, Home, ShoppingBag, BookOpen, Landmark, ScrollText, Store, Dumbbell, Castle,
  Zap, Dices, PawPrint, Scroll, Scale,
} from 'lucide-react';

// Lazy routes — each chunk loads only its scope's JSON on demand.
const EventTimeline = lazy(() => import('./views/EventTimeline'));
const HeroEncyclopedia = lazy(() => import('./views/HeroEncyclopedia'));
const ItemIndex = lazy(() => import('./views/ItemIndex'));
const SmithyForge = lazy(() => import('./views/SmithyForge'));
const GachaTimeline = lazy(() => import('./views/GachaTimeline'));
const GuildTech = lazy(() => import('./views/GuildTech'));
const MonopolySim = lazy(() => import('./views/MonopolySim'));
const GearRefinement = lazy(() => import('./views/GearRefinement'));
const HomelandCalc = lazy(() => import('./views/HomelandCalc'));
const MerchantShop = lazy(() => import('./views/MerchantShop'));
const ProgressionLab = lazy(() => import('./views/ProgressionLab'));
const SkillLab = lazy(() => import('./views/SkillLab'));
const ChapterRaid = lazy(() => import('./views/ChapterRaid'));
const ArenaColiseum = lazy(() => import('./views/ArenaColiseum'));
const QuestBoard = lazy(() => import('./views/QuestBoard'));
const MarketHall = lazy(() => import('./views/MarketHall'));
const CodexArchive = lazy(() => import('./views/CodexArchive'));
const GuildHall = lazy(() => import('./views/GuildHall'));
const MaxOutPlanner = lazy(() => import('./views/MaxOutPlanner'));
const CpLab = lazy(() => import('./views/CpLab'));
const Casino = lazy(() => import('./views/Casino'));
const Bestiary = lazy(() => import('./views/Bestiary'));
const StoryArchive = lazy(() => import('./views/StoryArchive'));
const ShopValue = lazy(() => import('./views/ShopValue'));
const DataLabViews = lazy(() => import('./views/DataLabRoute'));

function BootGate({ children }) {
  const { loading, progress, error, retry } = useGameData();
  if (loading) {
    const keys = Object.keys(progress || {});
    const done = keys.filter((k) => progress[k] === 'success').length;
    const pct = Math.round((done / Math.max(1, keys.length)) * 100);
    return (
      <div className="fixed inset-0 bg-[#060914] flex flex-col items-center justify-center z-50 text-slate-100 px-4">
        <div className="flex items-center gap-3 mb-4">
          <Loader2 className="h-6 w-6 text-sao-blue animate-spin" />
          <h1 className="text-lg font-bold tracking-wider uppercase">Syncing core database</h1>
        </div>
        <p className="text-xs text-slate-400 font-mono mb-6">Heroes · Items · Skills · Gear · Bosses ({pct}%) — route data loads on demand</p>
        <div className="w-full max-w-sm bg-[#162235] border border-[#1f2e46] h-2 rounded-full overflow-hidden mb-8">
          <div className="bg-sao-blue h-full rounded-full transition-all duration-300" style={{ width: `${pct}%` }} />
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-1.5 text-[10px] font-mono text-slate-500 max-w-sm w-full bg-[#162235]/20 border border-[#1f2e46]/40 p-4 rounded">
          {keys.map((key) => (
            <div key={key} className="flex justify-between items-center">
              <span className="uppercase text-[9px] text-slate-400">{key}</span>
              <span className={progress[key] === 'success' ? 'text-sao-green font-bold' : 'text-sao-blue animate-pulse'}>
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
          <p className="text-xs font-mono text-slate-400">Failed to download core configs:</p>
          <div className="bg-[#0c1322] p-3 rounded text-left font-mono text-xs text-sao-red border border-sao-red/30 break-words">{error}</div>
          <button onClick={retry} className="w-full py-2 bg-sao-red hover:bg-red-600 text-slate-100 text-xs font-bold border border-red-500 rounded">Retry Connection</button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

const SECTIONS = [
  {
    id: 'ref', title: 'Reference Index', items: [
      { to: '/events', label: 'Event Timeline', icon: Calendar, scope: 'events' },
      { to: '/heroes', label: 'Hero Encyclopedia', icon: Shield, scope: 'heroes' },
      { to: '/progression', label: 'Progression Lab', icon: Dumbbell, scope: 'progression' },
      { to: '/skills', label: 'Skill & Talent Lab', icon: ScrollText, scope: 'skills' },
      { to: '/items', label: 'Item Database', icon: Package, scope: 'items' },
      { to: '/smithy', label: 'Smithy & Equipment', icon: Hammer, scope: 'smithy' },
      { to: '/shops', label: 'Merchant Shop', icon: ShoppingBag, scope: 'shops' },
      { to: '/market', label: 'Market Hall', icon: Store, scope: 'shops' },
      { to: '/shop-value', label: 'Shop Value', icon: Scale, scope: 'shops' },
      { to: '/pets', label: 'Companion Pets', icon: Heart, scope: 'pets' },
      { to: '/codex', label: 'Codex Archive', icon: BookOpen, scope: 'codex' },
      { to: '/bestiary', label: 'Bestiary', icon: PawPrint, scope: 'bestiary' },
      { to: '/story', label: 'Story Archive', icon: Scroll, scope: 'story' },
    ],
  },
  {
    id: 'lab', title: 'Datamining Labs', items: [
      { to: '/synergy', label: 'Synergy Planner', icon: Users, scope: 'strategy' },
      { to: '/maxout', label: 'Max-Out Planner', icon: Dumbbell, scope: 'progression' },
      { to: '/cp-lab', label: 'CP Lab', icon: Zap, scope: 'progression' },
      { to: '/casino', label: 'Event Casino', icon: Dices, scope: 'events_extra' },
      { to: '/gacha', label: 'Gacha Simulator', icon: Compass, scope: 'gacha' },
      { to: '/bosses', label: 'Floor Bosses', icon: Swords, scope: 'bosses' },
      { to: '/chapters', label: 'Chapters & Raids', icon: Landmark, scope: 'chapters' },
      { to: '/arena', label: 'Arena & Coliseum', icon: Trophy, scope: 'arena' },
      { to: '/trials', label: 'Challenge Trials', icon: Trophy, scope: 'trials' },
      { to: '/exams', label: 'Combat Exams', icon: Award, scope: 'trials' },
      { to: '/shrine', label: 'Core Relics', icon: Activity, scope: 'shrine' },
      { to: '/guild', label: 'Guild Hall', icon: Castle, scope: 'guild' },
      { to: '/guildtech', label: 'Guild Academy', icon: Award, scope: 'guild' },
      { to: '/quests', label: 'Quest Board', icon: ScrollText, scope: 'quests' },
      { to: '/monopoly', label: 'Monopoly Board', icon: Compass, scope: 'monopoly' },
      { to: '/gear', label: 'Gear Refinement', icon: Hammer, scope: 'gear' },
      { to: '/homeland', label: 'Homeland Upgrades', icon: Home, scope: 'homeland' },
    ],
  },
  {
    id: 'util', title: 'Account Utilities', items: [
      { to: '/vitality', label: 'Vitality Tracker', icon: CheckSquare, scope: 'quests' },
      { to: '/mailbox', label: 'System Mailroom', icon: Mail, scope: 'mail' },
      { to: '/vip', label: 'VIP Privileges', icon: Star, scope: 'vip' },
      { to: '/welfare', label: 'Gift Code Vault', icon: Gift, scope: 'welfare' },
    ],
  },
];

function Sidebar({ mobileOpen, onNav }) {
  const [open, setOpen] = useState({ ref: true, lab: true, util: true });
  return (
    <nav aria-label="Database sections" className={`${mobileOpen ? 'block' : 'hidden'} lg:block lg:col-span-3 bg-[#0c1322]/60 p-3 rounded border border-[#1f2e46] lg:sticky lg:top-[140px] z-30 space-y-4`}>
      {SECTIONS.map((sec) => (
        <div key={sec.id} className="space-y-1">
          <button onClick={() => setOpen((o) => ({ ...o, [sec.id]: !o[sec.id] }))}
            aria-expanded={!!open[sec.id]}
            className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-bold text-slate-500 hover:text-slate-300 uppercase tracking-wider font-mono">
            <span>{sec.title}</span>
            {open[sec.id] ? <ChevronDown className="h-3 w-3" /> : <ChevronRight className="h-3 w-3" />}
          </button>
          {open[sec.id] && (
            <div className="space-y-0.5 pt-1">
              {sec.items.map((it) => {
                const Icon = it.icon;
                return (
                  <NavLink key={it.to} to={it.to} onClick={onNav}
                    className={({ isActive }) => `w-full flex items-center gap-2.5 px-4 py-2 text-[11px] font-bold transition-all duration-150 rounded ${isActive ? 'bg-[#162235] text-sao-blue border-l-2 border-sao-blue' : 'text-slate-400 hover:bg-[#162235]/30 hover:text-slate-200 border-l-2 border-transparent'}`}>
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" /><span>{it.label}</span>
                  </NavLink>
                );
              })}
            </div>
          )}
        </div>
      ))}
    </nav>
  );
}

function Routed({ scope, children }) {
  return (
    <ErrorBoundary>
      <ScopeGate scope={scope}>{children}</ScopeGate>
    </ErrorBoundary>
  );
}

function AppShell() {
  const { manifest } = useGameData();
  const [mobileOpen, setMobileOpen] = useState(false);
  const version = manifest?.version || '2026.08.27';
  const count = manifest?.count || 34;

  return (
    <div className="min-h-screen flex flex-col bg-[#060914]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-sao-blue focus:text-black focus:px-3 focus:py-1 focus:rounded text-xs font-bold">Skip to content</a>
      <header className="bg-[#0c1322] border-b border-[#1f2e46] px-6 py-4 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4">
            <NavLink to="/events" className="flex items-center gap-3">
              <div className="bg-sao-blue/10 border border-sao-blue/30 p-2 rounded"><Swords className="h-5 w-5 text-sao-blue" /></div>
              <div>
                <h1 className="text-base font-bold tracking-wider text-slate-100">SAO II GAME DATABASE</h1>
                <p className="text-[10px] text-slate-400 font-mono">Static Wiki &amp; Datamined Specifications Portal</p>
              </div>
            </NavLink>
            <div className="hidden md:flex items-center gap-4 bg-[#162235]/40 border border-[#1f2e46] px-4 py-1.5 rounded text-xs font-mono">
              <div><span className="text-slate-500 text-[9px] uppercase mr-1">Data Version:</span><span className="font-bold text-slate-300">{version}</span></div>
              <div className="h-4 w-[1px] bg-[#1f2e46]" />
              <div><span className="text-slate-500 text-[9px] uppercase mr-1">Tables:</span><span className="font-bold text-slate-300">{count}</span></div>
              <div className="h-4 w-[1px] bg-[#1f2e46]" />
              <div><span className="text-slate-500 text-[9px] uppercase mr-1">Client:</span><span className="font-bold text-sao-blue">EN_US</span></div>
            </div>
            <button className="lg:hidden px-3 py-1.5 border border-[#1f2e46] rounded text-xs font-bold text-slate-300" onClick={() => setMobileOpen((o) => !o)} aria-expanded={mobileOpen} aria-controls="db-nav">
              {mobileOpen ? 'Close menu' : 'Menu'}
            </button>
          </div>
          <GlobalSearch onNavigate={() => setMobileOpen(false)} />
        </div>
      </header>

      <div className="max-w-7xl w-full mx-auto px-6 py-6 flex-grow grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div id="db-nav" className="lg:col-span-3 contents lg:block">
          <Sidebar mobileOpen={mobileOpen} onNav={() => setMobileOpen(false)} />
        </div>
        <main id="main" className="lg:col-span-9 min-w-0">
          <Suspense fallback={<LoadingSkeleton label="Loading module…" />}>
            <Routes>
              <Route path="/" element={<Navigate to="/events" replace />} />
              <Route path="/events" element={<Routed scope="events"><EventTimeline /></Routed>} />
              <Route path="/heroes" element={<Routed scope="heroes"><HeroDeepLink /></Routed>} />
              <Route path="/heroes/:heroId" element={<Routed scope="heroes"><HeroDeepLink /></Routed>} />
              <Route path="/progression" element={<Routed scope="progression"><ProgressionLab /></Routed>} />
              <Route path="/maxout" element={<Routed scope="progression"><MaxOutPlanner /></Routed>} />
              <Route path="/cp-lab" element={<Routed scope="progression"><CpLab /></Routed>} />
              <Route path="/casino" element={<Routed scope="events_extra"><Casino /></Routed>} />
              <Route path="/bestiary" element={<Routed scope="bestiary"><Bestiary /></Routed>} />
              <Route path="/story" element={<Routed scope="story"><StoryArchive /></Routed>} />
              <Route path="/shop-value" element={<Routed scope="shops"><ShopValue /></Routed>} />
              <Route path="/skills" element={<Routed scope="skills"><SkillLab /></Routed>} />
              <Route path="/items" element={<Routed scope="items"><ItemIndex /></Routed>} />
              <Route path="/smithy" element={<Routed scope="smithy"><SmithyForge /></Routed>} />
              <Route path="/shops" element={<Routed scope="shops"><MerchantShop /></Routed>} />
              <Route path="/market" element={<Routed scope="shops"><MarketHall /></Routed>} />
              <Route path="/pets" element={<Routed scope="pets"><DataLabViews view="pets" /></Routed>} />
              <Route path="/codex" element={<Routed scope="codex"><CodexArchive /></Routed>} />
              <Route path="/synergy" element={<Routed scope="strategy"><DataLabViews view="synergy" /></Routed>} />
              <Route path="/gacha" element={<Routed scope="gacha"><GachaTimeline /></Routed>} />
              <Route path="/bosses" element={<Routed scope="bosses"><DataLabViews view="bosses" /></Routed>} />
              <Route path="/chapters" element={<Routed scope="chapters"><ChapterRaid /></Routed>} />
              <Route path="/arena" element={<Routed scope="arena"><ArenaColiseum /></Routed>} />
              <Route path="/trials" element={<Routed scope="trials"><DataLabViews view="trials" /></Routed>} />
              <Route path="/exams" element={<Routed scope="trials"><DataLabViews view="exams" /></Routed>} />
              <Route path="/shrine" element={<Routed scope="shrine"><DataLabViews view="shrine" /></Routed>} />
              <Route path="/guild" element={<Routed scope="guild"><GuildHall /></Routed>} />
              <Route path="/guildtech" element={<Routed scope="guild"><GuildTech /></Routed>} />
              <Route path="/quests" element={<Routed scope="quests"><QuestBoard /></Routed>} />
              <Route path="/vitality" element={<Routed scope="quests"><DataLabViews view="quests" /></Routed>} />
              <Route path="/monopoly" element={<Routed scope="monopoly"><MonopolySim /></Routed>} />
              <Route path="/gear" element={<Routed scope="gear"><GearRefinement /></Routed>} />
              <Route path="/homeland" element={<Routed scope="homeland"><HomelandCalc /></Routed>} />
              <Route path="/mailbox" element={<Routed scope="mail"><DataLabViews view="mailbox" /></Routed>} />
              <Route path="/vip" element={<Routed scope="vip"><DataLabViews view="vip" /></Routed>} />
              <Route path="/welfare" element={<Routed scope="welfare"><DataLabViews view="welfare" /></Routed>} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </main>
      </div>

      <footer className="bg-[#0c1322] border-t border-[#1f2e46] py-4 px-6 text-[10px] font-mono text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>SAO II Game Database · data v{version} · {count} tables · compiled from static client assets.</span>
          <span>Unofficial player-made utility. All game texts are property of their respective creators.</span>
        </div>
      </footer>
    </div>
  );
}

function HeroDeepLink() {
  const { heroId } = useParams();
  const [params] = useSearchParams();
  const initial = heroId || params.get('hero');
  return <HeroEncyclopedia key={initial || 'all'} deepLinkHeroId={initial} />;
}

function NotFound() {
  return (
    <div className="p-8 border border-dashed border-[#1f2e46] rounded text-center space-y-2">
      <h2 className="text-sm font-bold text-slate-200 uppercase">Unknown sector (404)</h2>
      <p className="text-xs font-mono text-slate-500">This link does not exist. Use search or the index to continue.</p>
      <NavLink to="/events" className="inline-block mt-2 px-4 py-1.5 border border-sao-blue/50 text-sao-blue text-xs font-bold rounded">Back to Event Timeline</NavLink>
    </div>
  );
}

export default function App() {
  return (
    <GameDataProvider>
      <HashRouter>
        <BootGate>
          <AppShell />
        </BootGate>
      </HashRouter>
    </GameDataProvider>
  );
}
