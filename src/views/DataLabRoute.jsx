import React from 'react';
import { SynergyPlanner, FloorBosses, VitalityTracker, CompanionPets, ChallengeTrials, CombatExams, SystemMailroom, VipPrivileges, CoreRelics, GiftVault } from './DataLab';

const MAP = {
  synergy: SynergyPlanner,
  bosses: FloorBosses,
  quests: VitalityTracker,
  pets: CompanionPets,
  trials: ChallengeTrials,
  exams: CombatExams,
  mailbox: SystemMailroom,
  vip: VipPrivileges,
  shrine: CoreRelics,
  welfare: GiftVault,
};

export default function DataLabRoute({ view }) {
  const C = MAP[view];
  if (!C) return <div className="text-xs font-mono text-slate-500">Unknown lab: {view}</div>;
  return <C />;
}
