
import React from 'react';

export interface ResonanceBadgeProps {
  value: number; // 0–100
  label?: string;
}

export const ResonanceBadge: React.FC<ResonanceBadgeProps> = ({
  value,
  label,
}) => {
  const v = Math.max(0, Math.min(100, value));
  let color = 'text-zinc-300 border-zinc-600';
  if (v >= 70) color = 'text-emerald-300 border-emerald-500';
  else if (v <= 30) color = 'text-amber-300 border-amber-500';

  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] bg-black/60',
        color,
      ].join(' ')}
    >
      <span>{label ?? 'Resonance'}</span>
      <span className="font-mono">{v.toFixed(0)}%</span>
    </span>
  );
};

export default ResonanceBadge;
