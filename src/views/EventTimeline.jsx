import React, { useState, useMemo } from 'react';
import { useGameData } from '../hooks/useGameData';
import { Calendar, ShieldAlert, Clock, Filter, Info, Server, HelpCircle } from 'lucide-react';

export default function EventTimeline() {
  const { activities, activityTemplates, activitySteps, loading, error } = useGameData();

  const stepsFor = (templateId) => (activitySteps || [])
    .filter((s) => s.cfgActivityTemplateId === templateId)
    .sort((a, b) => a.step - b.step);
  
  // Default launch date is 7 days ago, making today "Server Day 8"
  const defaultLaunchDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 7);
    return d.toISOString().split('T')[0];
  }, []);

  const [launchDateStr, setLaunchDateDateStr] = useState(defaultLaunchDate);
  const [overrideDayStr, setOverrideDayStr] = useState('');
  const [activeTab, setActiveTab] = useState('active'); // 'active' | 'upcoming' | 'all'
  const [selectedActivity, setSelectedActivity] = useState(null);

  // Compute current Server Day
  const serverDay = useMemo(() => {
    if (overrideDayStr) {
      const parsed = parseInt(overrideDayStr, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    const launchDate = new Date(launchDateStr);
    const today = new Date();
    // Reset hours to get exact day differences
    launchDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    const diffTime = Math.abs(today - launchDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    // If today is before launch date, return 0 or negative
    if (today < launchDate) {
      return -Math.floor((launchDate - today) / (1000 * 60 * 60 * 24));
    }
    return diffDays + 1; // Launch day is Day 1
  }, [launchDateStr, overrideDayStr]);

  // Merge and calculate all events
  const timelineEvents = useMemo(() => {
    if (!activities || !activityTemplates) return [];

    const today = new Date();
    today.setHours(0,0,0,0);

    return activities.map(act => {
      // Find template
      const template = activityTemplates.find(t => t.cfgActivityTemplateId === act.cfgActivityTemplateId);
      const name = template ? template.name : `Activity #${act.activityId}`;
      const desc1 = template ? template.desc1 : '';
      const desc2 = template ? template.desc2 : '';
      const poster = template ? template.poster : 0;
      const type = template ? template.type : 0;

      let isActive = false;
      let startInfo = '';
      let endInfo = '';
      let relativeDaysLeft = null;
      let isRelative = false;

      if (act.startDate && act.endDate) {
        // Absolute calendar event
        const startDate = new Date(act.startDate);
        const endDate = new Date(act.endDate);
        startDate.setHours(0,0,0,0);
        endDate.setHours(23,59,59,999);

        const now = new Date();
        isActive = now >= startDate && now <= endDate;
        
        startInfo = act.startDate;
        endInfo = act.endDate;
        isRelative = false;
        
        if (now < startDate) {
          const diff = Math.ceil((startDate - now) / (1000 * 60 * 60 * 24));
          relativeDaysLeft = `Starts in ${diff}d`;
        } else if (isActive) {
          const diff = Math.ceil((endDate - now) / (1000 * 60 * 60 * 24));
          relativeDaysLeft = `${diff}d left`;
        } else {
          relativeDaysLeft = 'Ended';
        }
      } else {
        // Relative server launch day event
        isRelative = true;
        const start = act.startDay;
        const end = act.endDay;
        isActive = serverDay >= start && serverDay <= end;
        
        startInfo = `Server Day ${start}`;
        endInfo = `Server Day ${end}`;

        if (serverDay < start) {
          relativeDaysLeft = `Starts in ${start - serverDay}d`;
        } else if (isActive) {
          relativeDaysLeft = `${end - serverDay + 1}d left`;
        } else {
          relativeDaysLeft = 'Ended';
        }
      }

      // Map categories
      let categoryName = 'General Event';
      if (act.category === 1) categoryName = 'Limited Calendar Event';
      else if (act.category === 2) categoryName = 'Server Launch Cycle';
      else if (act.category === 4) categoryName = 'Special Festival';
      else if (act.category === 5) categoryName = 'Server Merge';

      return {
        ...act,
        name,
        desc1,
        desc2,
        poster,
        type,
        isActive,
        startInfo,
        endInfo,
        relativeDaysLeft,
        isRelative,
        categoryName
      };
    }).sort((a, b) => {
      // Sort: Active first, then by start criteria
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      return b.activityId - a.activityId;
    });
  }, [activities, activityTemplates, serverDay]);

  // Filter events based on selected tab
  const filteredEvents = useMemo(() => {
    return timelineEvents.filter(evt => {
      if (activeTab === 'active') return evt.isActive;
      if (activeTab === 'upcoming') {
        if (evt.isActive) return false;
        if (evt.isRelative) return evt.startDay > serverDay;
        else {
          const now = new Date();
          const start = new Date(evt.startDate);
          return now < start;
        }
      }
      return true; // 'all'
    });
  }, [timelineEvents, activeTab, serverDay]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="text-sao-blue text-lg animate-pulse">🛰️ ANALYZING TIMELINE CHRONOLOGY...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-950/40 border border-sao-red p-4 text-sao-red rounded">
        ⚠️ Failed to parse timeline: {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Immersive SAO HUD Panel for Server Age inputs */}
      <div className="bg-sao-slate/60 border border-sao-blue/30 p-5 rounded-lg shadow-sao-glow hologram-grid">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-sao-blue flex items-center gap-2">
              <Server className="h-5 w-5" /> SERVER TIME INDEXING
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Synchronizing relative launch-day timelines (e.g. Day 1-7 races) with real-world calendar operations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex flex-col">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Server Launch Date</label>
              <input 
                type="date" 
                value={launchDateStr}
                onChange={(e) => {
                  setLaunchDateDateStr(e.target.value);
                  setOverrideDayStr('');
                }}
                className="bg-sao-dark border border-sao-blue/50 text-slate-100 rounded px-3 py-1 text-sm focus:outline-none focus:shadow-sao-glow"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">Override Server Day</label>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  min="1"
                  placeholder="e.g. 15"
                  value={overrideDayStr}
                  onChange={(e) => setOverrideDayStr(e.target.value)}
                  className="w-24 bg-sao-dark border border-sao-blue/50 text-slate-100 rounded px-3 py-1 text-sm focus:outline-none focus:shadow-sao-glow"
                />
                {(overrideDayStr || launchDateStr) && (
                  <button 
                    onClick={() => {
                      setOverrideDayStr('');
                      setLaunchDateDateStr(defaultLaunchDate);
                    }}
                    className="text-xs bg-sao-blue/20 hover:bg-sao-blue/40 border border-sao-blue/50 px-2 py-1 rounded text-sao-blue transition-all"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <div className="bg-sao-blue/10 border border-sao-blue/40 px-4 py-2 rounded flex flex-col items-center justify-center min-w-[100px] shadow-sao-glow">
              <span className="text-[10px] text-sao-blue uppercase tracking-wider font-bold">CURRENT STATUS</span>
              <span className="text-xl font-black text-sao-blue animate-pulse">DAY {serverDay > 0 ? serverDay : `-${Math.abs(serverDay)}`}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs & Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Event List (Left 7-columns) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex border-b border-sao-border">
            {['active', 'upcoming', 'all'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-2 text-xs uppercase tracking-wider font-bold border-t border-x transition-all duration-300 ${
                  activeTab === tab
                    ? 'bg-sao-slate border-sao-blue text-sao-blue shadow-sao-glow'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-sao-slate/20'
                } sao-clip-tab`}
                style={{ marginBottom: '-1px' }}
              >
                {tab === 'active' && '● Active Now'}
                {tab === 'upcoming' && '○ Upcoming Operations'}
                {tab === 'all' && 'All Operations'}
              </button>
            ))}
          </div>

          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredEvents.length === 0 ? (
              <div className="text-center p-12 bg-sao-slate/10 border border-dashed border-sao-border rounded">
                <Clock className="h-8 w-8 text-slate-500 mx-auto mb-2" />
                <p className="text-sm text-slate-400">No events found in this index.</p>
              </div>
            ) : (
              filteredEvents.map((evt) => (
                <div 
                  key={evt.activityId}
                  onClick={() => setSelectedActivity(evt)}
                  className={`p-4 bg-sao-slate/40 border transition-all duration-300 cursor-pointer flex justify-between items-center group ${
                    selectedActivity?.activityId === evt.activityId
                      ? 'border-sao-blue bg-sao-slate/80 shadow-sao-glow scale-[1.01]'
                      : 'border-sao-border hover:border-sao-blue/50 hover:bg-sao-slate/60'
                  } sao-clip-poly`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                        evt.isRelative 
                          ? 'bg-sao-blue/20 text-sao-blue border border-sao-blue/30' 
                          : 'bg-sao-purple/20 text-sao-purple border border-sao-purple/30'
                      }`}>
                        {evt.isRelative ? 'Launch Day' : 'Fixed Date'}
                      </span>
                      <span className="text-xs text-slate-400 font-semibold">{evt.categoryName}</span>
                    </div>

                    <h3 className="font-bold text-slate-100 group-hover:text-sao-blue transition-colors text-sm">
                      {evt.name}
                    </h3>
                    
                    <p className="text-xs text-slate-400 line-clamp-1 max-w-[400px]">
                      {evt.desc1}
                    </p>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1">
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      evt.isActive 
                        ? 'text-sao-green bg-sao-green/10' 
                        : 'text-sao-orange bg-sao-orange/10'
                    }`}>
                      {evt.relativeDaysLeft}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {evt.startInfo} ~ {evt.endInfo}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Detailed Hologram Panel (Right 5-columns) */}
        <div className="lg:col-span-5">
          {selectedActivity ? (
            <div className="bg-sao-slate/70 border border-sao-blue/40 p-6 rounded-lg shadow-sao-glow space-y-6 animate-pulse-slow relative hologram-grid">
              <div className="flex items-center justify-between border-b border-sao-blue/30 pb-4">
                <div>
                  <span className="text-[10px] text-sao-blue font-bold tracking-widest uppercase">TACTICAL OPERATION MODULE</span>
                  <h3 className="text-lg font-black text-sao-blue mt-1 uppercase">{selectedActivity.name}</h3>
                </div>
                <button 
                  onClick={() => setSelectedActivity(null)}
                  className="text-xs text-slate-400 hover:text-slate-200 border border-sao-border px-2 py-1 rounded"
                >
                  Close
                </button>
              </div>

              <div className="space-y-4 text-xs">
                {/* Status HUD Widget */}
                <div className="grid grid-cols-2 gap-3 bg-sao-dark border border-sao-border p-3 rounded">
                  <div>
                    <span className="text-slate-500 block">Operation Mode</span>
                    <span className="font-bold text-slate-200">
                      {selectedActivity.isRelative ? 'Dynamic Cycle' : 'Static Calendar'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Time Duration</span>
                    <span className="font-bold text-sao-blue">
                      {selectedActivity.relativeDaysLeft}
                    </span>
                  </div>
                  <div className="mt-2">
                    <span className="text-slate-500 block">Active Start</span>
                    <span className="font-bold text-slate-300 font-mono">{selectedActivity.startInfo}</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-slate-500 block">Active End</span>
                    <span className="font-bold text-slate-300 font-mono">{selectedActivity.endInfo}</span>
                  </div>
                </div>

                {/* Event Description */}
                <div className="space-y-2">
                  <span className="text-sao-blue font-bold flex items-center gap-1">
                    <Info className="h-3.5 w-3.5" /> MISSION BRIEFING
                  </span>
                  <div className="bg-sao-dark/40 border border-sao-border p-4 rounded text-slate-300 leading-relaxed whitespace-pre-line font-mono text-[11px]">
                    {selectedActivity.desc1 || 'No tactical briefing coordinates provided.'}
                  </div>
                </div>

                {/* Phase steps: what to do + claim (cfg_activity_step) */}
                {(() => {
                  const steps = stepsFor(selectedActivity.cfgActivityTemplateId);
                  if (steps.length === 0) return null;
                  return (
                    <div className="space-y-2">
                      <span className="text-sao-blue font-bold">📶 PHASE MILESTONES ({steps.length})</span>
                      <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
                        {steps.map((s) => (
                          <div key={s.recordId} className="bg-sao-dark/40 border border-sao-border p-2.5 rounded font-mono text-[10px]">
                            <div className="flex justify-between text-slate-300">
                              <span className="font-bold">{s.prefix || `Step ${s.step}`} {s.value1 ? `${s.value1}` : ''} {s.suffix || ''}</span>
                              <span className="text-slate-500">×{s.maxAcquireCount || 1}</span>
                            </div>
                            {(s.items?.length > 0) && (
                              <div className="text-sao-green mt-0.5">↳ {(s.items || []).map((id, i) => `#${id}×${(s.itemAmounts || [])[i]}`).join(' · ')}</div>
                            )}
                            {(s.costItems?.length > 0) && (
                              <div className="text-sao-orange mt-0.5">cost {(s.costItems || []).map((id, i) => `#${id}×${(s.costItemAmounts || [])[i]}`).join(' · ')}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Sub activity nodes linked to it */}
                {selectedActivity.subActivityIds && selectedActivity.subActivityIds.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-sao-blue font-bold">🔗 TARGET SUB-ACTIVITIES ({selectedActivity.subActivityIds.length})</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedActivity.subActivityIds.map(subId => (
                        <span 
                          key={subId}
                          className="bg-sao-dark border border-sao-border text-slate-300 px-2 py-1 rounded font-mono text-[10px]"
                        >
                          Node ID: {subId}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Technical Specifications */}
                <div className="border-t border-sao-border/50 pt-4 space-y-1 text-[10px] text-slate-500 font-mono">
                  <div>Activity Index ID: <span className="text-slate-400">{selectedActivity.activityId}</span></div>
                  <div>Template Config ID: <span className="text-slate-400">{selectedActivity.cfgActivityTemplateId}</span></div>
                  <div>Link Event Node: <span className="text-slate-400">{selectedActivity.linkActivityId || 'None'}</span></div>
                  <div>Vite Client Render: <span className="text-slate-400">ActivityType {selectedActivity.type}</span></div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-sao-slate/20 border border-dashed border-sao-border p-8 rounded-lg text-center h-[350px] flex flex-col items-center justify-center">
              <Calendar className="h-12 w-12 text-slate-500 mb-3 animate-pulse" />
              <h3 className="font-bold text-slate-300 text-sm">Select Operation Node</h3>
              <p className="text-xs text-slate-500 max-w-[200px] mt-2">
                Click on any cataloged battle node on the left to pull its full holographic details and reward structures.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
