
import React from 'react';

export interface StatCardProps {
  label: string;
  value: string | number;
  hint?: string;
}

const StatCard: React.FC<StatCardProps> = ({ label, value, hint }) => {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs space-y-1">
      <p className="text-zinc-500 uppercase tracking-wide text-[10px]">
        {label}
      </p>
      <p className="text-zinc-100 text-lg font-semibold">{value}</p>
      {hint && <p className="text-[11px] text-zinc-500">{hint}</p>}
    </div>
  );
};

export default StatCard;
