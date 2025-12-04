import React from 'react';

export interface SeedHistoryProps {
  seeds: number[];
}

const SeedHistory: React.FC<SeedHistoryProps> = ({ seeds }) => {
  if (!seeds.length) return null;

  return (
    <div className="space-y-1 text-xs text-zinc-100">
      <p className="text-[11px] font-semibold text-zinc-300">Seed history</p>
      <p className="font-mono text-[11px] text-zinc-300">
        {seeds.join(', ')}
      </p>
    </div>
  );
};

export default SeedHistory;
