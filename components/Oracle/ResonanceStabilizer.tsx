import React from 'react';

export interface ResonanceStabilizerProps {
  level: number; // 0-100
}

const ResonanceStabilizer: React.FC<ResonanceStabilizerProps> = ({ level }) => {
  const value = Math.max(0, Math.min(100, level));
  return (
    <section className="space-y-1 text-xs text-violet-50">
      <p className="text-[11px] font-semibold text-violet-300">Resonance stability</p>
      <div className="h-1.5 w-full rounded-full bg-violet-950/60">
        <div
          className="h-full rounded-full bg-violet-500"
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="text-[11px] text-violet-300/90">{value.toFixed(0)}%</p>
    </section>
  );
};

export default ResonanceStabilizer;
