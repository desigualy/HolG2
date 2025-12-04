import React from 'react';

export interface SeedProgressProps {
  value: number; // 0-1
}

const SeedProgress: React.FC<SeedProgressProps> = ({ value }) => {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  return (
    <div className="space-y-1 text-xs text-zinc-100">
      <div className="h-1.5 w-full rounded-full bg-zinc-800">
        <div
          className="h-full rounded-full bg-emerald-500"
          style={{ width: `${pct}%` }}
        />
      </div>
      <p className="text-[11px] text-zinc-400">
        Seed initialisation {pct.toFixed(0)}%
      </p>
    </div>
  );
};

export default SeedProgress;
