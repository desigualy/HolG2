import React from 'react';

export interface FeelingForecastEntry {
  label: string;
  likelihood: number; // 0-1
}

export interface FeelingForecastProps {
  entries: FeelingForecastEntry[];
}

const FeelingForecast: React.FC<FeelingForecastProps> = ({ entries }) => {
  if (!entries.length) return null;

  return (
    <ul className="space-y-1 text-xs">
      {entries.map((entry) => {
        const pct = Math.round(Math.max(0, Math.min(1, entry.likelihood)) * 100);
        return (
          <li key={entry.label} className="flex items-center justify-between gap-2">
            <span className="text-emerald-100">{entry.label}</span>
            <span className="text-emerald-300">{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
};

export default FeelingForecast;
