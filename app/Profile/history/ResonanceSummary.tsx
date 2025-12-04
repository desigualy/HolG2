'use client';

import React from 'react';
import type { HistoryEntry } from './appProfilehistoryHistoryTimeline';

interface ResonanceSummaryProps {
  entries: HistoryEntry[];
}

const calcAverage = (values: number[]): number | null => {
  if (!values.length) return null;
  const total = values.reduce((sum, v) => sum + v, 0);
  return Math.round((total / values.length) * 10) / 10;
};

const ResonanceSummary: React.FC<ResonanceSummaryProps> = ({ entries }) => {
  const scores = entries
    .map((e) => e.resonanceScore)
    .filter((v): v is number => typeof v === 'number');

  const average = calcAverage(scores);
  const trips = entries.length;

  return (
    <div className="rounded-lg bg-indigo-50 p-4 text-sm text-indigo-900">
      <h3 className="mb-2 text-sm font-semibold">Emotional travel summary</h3>
      <p className="mb-1">
        <span className="font-medium">{trips}</span> trips recorded in your
        resonance history.
      </p>
      {average != null ? (
        <p>
          Average resonance score:{' '}
          <span className="font-semibold">{average}%</span>
        </p>
      ) : (
        <p>No resonance scores yet. Your future trips will build this profile.</p>
      )}
    </div>
  );
};

export default ResonanceSummary;