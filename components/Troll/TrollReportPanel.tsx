
import React from 'react';

export interface TrollReport {
  id: string;
  reporter: string;
  summary: string;
  createdAt: string;
  status?: 'open' | 'reviewed' | 'closed';
}

export interface TrollReportPanelProps {
  reports: TrollReport[];
  onSelect?: (id: string) => void;
}

const statusStyle: Record<NonNullable<TrollReport['status']>, string> = {
  open: 'text-amber-300',
  reviewed: 'text-sky-300',
  closed: 'text-zinc-400',
};

export const TrollReportPanel: React.FC<TrollReportPanelProps> = ({
  reports,
  onSelect,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-xs">
      <h3 className="text-sm font-semibold text-zinc-100">Community reports</h3>
      <ul className="space-y-1">
        {reports.map((r) => (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onSelect && onSelect(r.id)}
              className="w-full text-left rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 hover:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-200">{r.reporter}</span>
                <span className="text-[10px] text-zinc-500">
                  {new Date(r.createdAt).toLocaleString()}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 line-clamp-2">
                {r.summary}
              </p>
              {r.status && (
                <p className={`mt-1 text-[10px] ${statusStyle[r.status]}`}>
                  {r.status}
                </p>
              )}
            </button>
          </li>
        ))}
        {reports.length === 0 && (
          <p className="text-[11px] text-zinc-500">
            No recent reports. Troll is watching quietly.
          </p>
        )}
      </ul>
    </section>
  );
};

export default TrollReportPanel;
