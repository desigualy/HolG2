
import React from 'react';

export interface HealthMeterProps {
  score: number; // 0–100
  label?: string;
}

export const HealthMeter: React.FC<HealthMeterProps> = ({ score, label }) => {
  const value = Math.max(0, Math.min(100, score));
  let color = 'bg-emerald-500';
  if (value < 40) color = 'bg-amber-400';
  if (value < 20) color = 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>{label ?? "System health"}</span>
        <span>{value.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
        <div
          className={`h-full ${color} transition-[width] duration-300`}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
};

export default HealthMeter;
