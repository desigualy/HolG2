import React from 'react';

export interface TrollDetectionProps {
  riskLevel: 'low' | 'medium' | 'high';
  reason?: string;
}

const badgeClass: Record<string, string> = {
  low: 'bg-emerald-900/50 text-emerald-200 border-emerald-700',
  medium: 'bg-amber-900/50 text-amber-100 border-amber-700',
  high: 'bg-red-900/60 text-red-100 border-red-700',
};

const TrollDetection: React.FC<TrollDetectionProps> = ({ riskLevel, reason }) => {
  const classes = badgeClass[riskLevel] ?? badgeClass.low;
  return (
    <div className={`rounded-lg border px-3 py-2 text-xs ${classes}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide">
        Troll risk: {riskLevel}
      </p>
      {reason && <p className="mt-1 text-[11px]">{reason}</p>}
    </div>
  );
};

export default TrollDetection;
