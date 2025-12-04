// components/dev/FallbackLogViewer.tsx
'use client';

import React from 'react';

export type FallbackLevel = 'info' | 'warn' | 'error';

export interface FallbackLogEntry {
  id: string;
  timestamp: string;
  level: FallbackLevel;
  message: string;
  agent: string;
  context?: Record<string, unknown>;
  stack?: string;
}

export interface FallbackLogViewerProps {
  logs: FallbackLogEntry[];
}

/**
 * Simple dev-only fallback log viewer.
 * Renders a table of entries with basic level colouring.
 */
const FallbackLogViewer: React.FC<FallbackLogViewerProps> = ({ logs }) => {
  if (!logs || logs.length === 0) {
    return (
      <section className="rounded-lg border border-dashed border-slate-300 bg-slate-50/60 p-4 text-sm text-slate-600">
        <p className="font-medium">No fallback logs found.</p>
        <p className="mt-1">
          When fallbacks are triggered by agents or runtime errors, they will
          appear here for inspection.
        </p>
      </section>
    );
  }

  const levelBadgeClass = (level: FallbackLevel) => {
    switch (level) {
      case 'error':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'warn':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'info':
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  return (
    <section className="overflow-x-auto rounded-lg border bg-white shadow-sm">
      <table className="min-w-full border-separate border-spacing-0 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="sticky top-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Time
            </th>
            <th className="sticky top-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Level
            </th>
            <th className="sticky top-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Agent
            </th>
            <th className="sticky top-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Message
            </th>
            <th className="sticky top-0 border-b px-3 py-2 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              Context
            </th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr
              key={log.id}
              className="hover:bg-slate-50/80 transition-colors"
            >
              <td className="border-b px-3 py-2 align-top font-mono text-xs text-slate-500">
                {log.timestamp}
              </td>
              <td className="border-b px-3 py-2 align-top">
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${levelBadgeClass(
                    log.level,
                  )}`}
                >
                  {log.level.toUpperCase()}
                </span>
              </td>
              <td className="border-b px-3 py-2 align-top text-xs font-mono text-slate-700">
                {log.agent}
              </td>
              <td className="border-b px-3 py-2 align-top text-sm text-slate-900">
                {log.message}
                {log.stack && (
                  <details className="mt-1 text-xs text-slate-600">
                    <summary className="cursor-pointer select-none text-[11px] font-medium">
                      Stack trace
                    </summary>
                    <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded bg-slate-900/95 p-2 font-mono text-[11px] text-slate-100">
                      {log.stack}
                    </pre>
                  </details>
                )}
              </td>
              <td className="border-b px-3 py-2 align-top text-xs text-slate-600">
                {log.context ? (
                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[11px]">
                    {JSON.stringify(log.context, null, 2)}
                  </pre>
                ) : (
                  <span className="text-slate-400">—</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
};

export default FallbackLogViewer;
