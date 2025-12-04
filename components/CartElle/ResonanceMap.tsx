
import React from 'react';

export interface ResonanceMapPoint {
  id: string;
  label: string;
  resonance: number; // 0–100
}

export interface ResonanceMapProps {
  points: ResonanceMapPoint[];
}

export const ResonanceMap: React.FC<ResonanceMapProps> = ({ points }) => {
  if (!points.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs space-y-2">
      <h3 className="text-sm font-semibold text-zinc-100">Resonance map</h3>
      <div className="flex gap-2 items-end h-32">
        {points.map((p) => {
          const v = Math.max(0, Math.min(100, p.resonance));
          const color =
            v >= 70 ? 'bg-emerald-500' : v >= 40 ? 'bg-amber-400' : 'bg-zinc-600';
          return (
            <div
              key={p.id}
              className="flex-1 flex flex-col items-center gap-1"
            >
              <div
                className={`w-full rounded-t-full ${color}`}
                style={{ height: `${Math.max(10, v)}%` }}
              />
              <span className="text-[11px] text-zinc-400 truncate w-full text-center">
                {p.label}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default ResonanceMap;
