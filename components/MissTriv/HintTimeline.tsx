
import React from 'react';

export interface HintEvent {
  id: string;
  title: string;
  timestamp: string;
}

export interface HintTimelineProps {
  events: HintEvent[];
}

export const HintTimeline: React.FC<HintTimelineProps> = ({ events }) => {
  if (!events.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">
        Hint timeline
      </h3>
      <ol className="space-y-2 text-xs max-h-48 overflow-y-auto">
        {events.map((e) => (
          <li key={e.id} className="flex items-start gap-3">
            <span className="mt-[5px] h-2 w-2 rounded-full bg-emerald-500" />
            <div>
              <p className="text-zinc-200">{e.title}</p>
              <p className="text-[10px] text-zinc-500">
                {new Date(e.timestamp).toLocaleString()}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default HintTimeline;
