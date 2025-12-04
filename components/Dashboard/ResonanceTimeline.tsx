
import React from 'react';

export interface ResonancePoint {
  id: string;
  label: string;
  value: number;
}

export interface ResonanceTimelineProps {
  points: ResonancePoint[];
}

const ResonanceTimeline: React.FC<ResonanceTimelineProps> = ({ points }) => {
  if (!points.length) return null;
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">Resonance Timeline</h3>
      <div className="flex gap-2 items-end h-32">
        {points.map(p=>{
          const v=Math.max(0,Math.min(100,p.value));
          const color=v>=70?'bg-emerald-500':v>=40?'bg-amber-400':'bg-zinc-600';
          return (
            <div key={p.id} className="flex-1 flex flex-col items-center gap-1">
              <div className={`w-full rounded-t-full ${color}`} style={{height:`${v}%`}}/>
              <span className="text-[10px] text-zinc-400 truncate">{p.label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
};
export default ResonanceTimeline;
