
import React from 'react';

export interface ErrorSummaryItem {
  id: string;
  source: string;
  message: string;
  firstSeen: string; // ISO
  lastSeen: string; // ISO
  count: number;
}

export interface ErrorSummaryProps {
  items: ErrorSummaryItem[];
}

export const ErrorSummary: React.FC<ErrorSummaryProps> = ({ items }) => {
  if (!items.length) {
    return (
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-500">
        No errors summarised for this window.
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">Error summary</h3>
        <p className="text-[11px] text-zinc-500">
          Condensed incidents grouped by source and message.
        </p>
      </header>
      <div className="max-h-64 overflow-y-auto border border-zinc-800 rounded-md bg-black/60">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-900 sticky top-0">
            <tr className="text-[11px] text-zinc-400">
              <th className="px-3 py-2 font-medium">Source</th>
              <th className="px-3 py-2 font-medium">Message</th>
              <th className="px-3 py-2 font-medium">Count</th>
              <th className="px-3 py-2 font-medium">Last seen</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr
                key={item.id}
                className="border-t border-zinc-800 hover:bg-zinc-900/70"
              >
                <td className="px-3 py-2 align-top text-zinc-200">
                  {item.source}
                </td>
                <td className="px-3 py-2 align-top text-zinc-300">
                  {item.message}
                </td>
                <td className="px-3 py-2 align-top text-zinc-200">
                  {item.count}
                </td>
                <td className="px-3 py-2 align-top text-zinc-400">
                  {new Date(item.lastSeen).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ErrorSummary;
