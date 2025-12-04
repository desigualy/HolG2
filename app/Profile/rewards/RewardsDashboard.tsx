'use client';

import React from 'react';

export interface RewardsSummary {
  points: number;
  totalPointsEarned: number;
  pointsExpiring?: number;
  tier: string;
  nextTier?: string;
  pointsNeeded?: number;
  journeys: number;
  lastEarned?: string;
}

interface RewardsDashboardProps {
  summary: RewardsSummary;
}

const formatDate = (iso?: string): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString();
};

const RewardsDashboard: React.FC<RewardsDashboardProps> = ({ summary }) => {
  const lastEarned = formatDate(summary.lastEarned);

  return (
    <div className="grid gap-4 rounded-xl bg-gradient-to-br from-indigo-50 via-white to-sky-50 p-4 md:grid-cols-4">
      <div className="flex flex-col justify-between rounded-lg bg-white/70 p-3 shadow-sm">
        <p className="text-xs text-gray-500">Available points</p>
        <p className="text-2xl font-bold text-indigo-700">
          {summary.points.toLocaleString()}
        </p>
        {summary.pointsExpiring != null && summary.pointsExpiring > 0 && (
          <p className="mt-1 text-[11px] text-amber-600">
            {summary.pointsExpiring.toLocaleString()} expiring soon
          </p>
        )}
      </div>

      <div className="flex flex-col justify-between rounded-lg bg-white/70 p-3 shadow-sm">
        <p className="text-xs text-gray-500">Tier</p>
        <p className="text-lg font-semibold text-gray-900">
          {summary.tier}
        </p>
        {summary.nextTier && summary.pointsNeeded != null && (
          <p className="mt-1 text-[11px] text-gray-600">
            {summary.pointsNeeded.toLocaleString()} pts to{' '}
            <span className="font-medium">{summary.nextTier}</span>
          </p>
        )}
      </div>

      <div className="flex flex-col justify-between rounded-lg bg-white/70 p-3 shadow-sm">
        <p className="text-xs text-gray-500">Journeys with HolidayGo2</p>
        <p className="text-lg font-semibold text-gray-900">
          {summary.journeys}
        </p>
        {lastEarned && (
          <p className="mt-1 text-[11px] text-gray-600">
            Last points earned on {lastEarned}
          </p>
        )}
      </div>

      <div className="flex flex-col justify-between rounded-lg bg-white/70 p-3 shadow-sm">
        <p className="text-xs text-gray-500">Lifetime points</p>
        <p className="text-lg font-semibold text-gray-900">
          {summary.totalPointsEarned.toLocaleString()}
        </p>
        <p className="mt-1 text-[11px] text-gray-500">
          Every journey contributes to your long-term comfort and rewards.
        </p>
      </div>
    </div>
  );
};

export default RewardsDashboard;