
import React from 'react';

export interface IssueEvent {
  id: string;
  label: string;
  timestamp: string;
  severity: 'info' | 'warn' | 'error';
}

export interface IssueTimelineProps {
  events: IssueEvent[];
}

const badgeColor: Record<IssueEvent['severity'], string> = {
  info: 'bg-sky-900/70 border-sky-600 text-sky-100',
  warn: 'bg-amber-900/70 border-amber-500 text-amber-100',
  error: 'bg-red-900/70 border-red-600 text-red-100',
};

export const IssueTimeline: React.FC<IssueTimelineProps> = ({ events }) => {
  if (!events.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">Issue timeline</h3>
      <ol className="space-y-2 text-xs max-h-64 overflow-y-auto">
        {events.map((e) => (
          <li key={e.id} className="flex items-start gap-3">
            <div className="flex flex-col items-center">
              <span className="h-2 w-2 rounded-full bg-zinc-500 mt-[5px]" />
              <span className="flex-1 w-px bg-zinc-800" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wide ${badgeColor[e.severity]}`}
                >
                  {e.severity}
                </span>
                <span className="text-[10px] text-zinc-500">
                  {new Date(e.timestamp).toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-zinc-200">{e.label}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default IssueTimeline;
