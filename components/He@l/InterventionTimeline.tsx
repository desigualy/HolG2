
import React from 'react';

export interface InterventionEvent {
  id: string;
  label: string;
  category: string;
  timestamp: string;
}

export interface InterventionTimelineProps {
  events: InterventionEvent[];
}

export const InterventionTimeline: React.FC<InterventionTimelineProps> = ({
  events,
}) => {
  if (!events.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">
        Interventions
      </h3>
      <ol className="space-y-2 text-xs max-h-64 overflow-y-auto">
        {events.map((e) => (
          <li key={e.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <span className="h-2 w-2 rounded-full bg-emerald-500 mt-[5px]" />
              <span className="flex-1 w-px bg-zinc-800" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-200">{e.label}</span>
                <span className="text-[10px] text-zinc-500">
                  {new Date(e.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400">{e.category}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default InterventionTimeline;
