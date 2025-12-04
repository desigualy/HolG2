
import React from 'react';

export interface ResonanceMeterProps {
  value: number; // 0–100
}

export const ResonanceMeter: React.FC<ResonanceMeterProps> = ({ value }) => {
  const v = Math.max(0, Math.min(100, value));
  let color = 'bg-zinc-400';
  if (v >= 70) color = 'bg-emerald-400';
  else if (v <= 30) color = 'bg-amber-400';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Resonance</span>
        <span>{v.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
        <div
          className={['h-full transition-[width] duration-300', color].join(' ')}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
};

export default ResonanceMeter;
