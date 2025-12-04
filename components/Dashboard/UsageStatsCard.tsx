
import React from 'react';

export interface UsageStats {
  sessions: number;
  activeAgents: number;
  avgResonance: number;
}

export interface UsageStatsCardProps {
  stats: UsageStats;
}

const UsageStatsCard: React.FC<UsageStatsCardProps> = ({ stats }) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs space-y-2">
      <h3 className="text-sm font-semibold text-zinc-100">Usage Stats</h3>
      <p className="text-zinc-300">Sessions: {stats.sessions}</p>
      <p className="text-zinc-300">Active Agents: {stats.activeAgents}</p>
      <p className="text-zinc-300">Avg Resonance: {stats.avgResonance}%</p>
    </section>
  );
};
export default UsageStatsCard;
