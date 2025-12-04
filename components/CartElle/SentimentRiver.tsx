
import React from 'react';

export interface SentimentRiverPoint {
  id: string;
  label: string;
  positive: number; // 0–100
  neutral: number;  // 0–100
  negative: number; // 0–100
}

export interface SentimentRiverProps {
  points: SentimentRiverPoint[];
}

export const SentimentRiver: React.FC<SentimentRiverProps> = ({ points }) => {
  if (!points.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs space-y-2">
      <h3 className="text-sm font-semibold text-zinc-100">Sentiment river</h3>
      <div className="space-y-1">
        {points.map((p) => {
          const total = Math.max(
            1,
            p.positive + p.neutral + p.negative,
          );
          const posWidth = (p.positive / total) * 100;
          const neuWidth = (p.neutral / total) * 100;
          const negWidth = (p.negative / total) * 100;

          return (
            <div key={p.id}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-zinc-300">{p.label}</span>
              </div>
              <div className="h-2 w-full rounded-full bg-zinc-900 overflow-hidden flex">
                <div
                  className="h-full bg-emerald-500"
                  style={{ width: `${posWidth}%` }}
                />
                <div
                  className="h-full bg-zinc-600"
                  style={{ width: `${neuWidth}%` }}
                />
                <div
                  className="h-full bg-red-500"
                  style={{ width: `${negWidth}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default SentimentRiver;
