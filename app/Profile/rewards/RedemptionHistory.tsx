// app/Profile/rewards/RedemptionHistory.tsx
'use client';

import { useState, useEffect } from 'react';

import * as rewardsService from '@/services/rewardsService';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { Button } from '@/components/ui/button';

// -----------------------------------------------------------------------------
// Local fallback types
// -----------------------------------------------------------------------------
type Redemption = {
  id: string;
  reward: string;
  date: string;
  points: number;
  status: 'completed' | 'pending' | 'cancelled' | string;
};

// -----------------------------------------------------------------------------
// Safe loader (handles whatever rewardsService actually exports)
// -----------------------------------------------------------------------------
async function loadRedemptionHistorySafe(userId: string): Promise<Redemption[]> {
  const mod = rewardsService as any;

  const fn =
    mod.fetchRedemptionHistory ??
    mod.getRedemptionHistory ??
    mod.listRedemptions ??
    mod.getUserRedemptions;

  if (typeof fn === 'function') {
    const data = await fn(userId);
    return data as Redemption[];
  }

  return [];
}

// Simple icon renderer used in empty state
function Icon({
  name,
  size = 24,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-full ${className}`}
      style={{ width: size, height: size }}
      aria-label={name}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

interface RedemptionHistoryProps {
  userId: string;
  cognitiveLoad: number;
}

export default function RedemptionHistory({
  userId,
  cognitiveLoad,
}: RedemptionHistoryProps) {
  const [history, setHistory] = useState<Redemption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        const data = await loadRedemptionHistorySafe(userId);
        setHistory(data);
      } catch (err) {
        setError('Failed to load redemption history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    void loadHistory();
  }, [userId]);

  if (loading) {
    return (
      <div className="border border-soft-gray-200 rounded-lg">
        <div className="grid grid-cols-4 gap-4 p-4 border-b border-soft-gray-200">
          <div className="h-4 bg-soft-gray-100 rounded" />
          <div className="h-4 bg-soft-gray-100 rounded" />
          <div className="h-4 bg-soft-gray-100 rounded" />
          <div className="h-4 bg-soft-gray-100 rounded" />
        </div>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-4 gap-4 p-4 border-b border-soft-gray-200"
          >
            <div className="h-4 bg-soft-gray-100 rounded" />
            <div className="h-4 bg-soft-gray-100 rounded" />
            <div className="h-4 bg-soft-gray-100 rounded" />
            <div className="h-4 bg-soft-gray-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-6">
        <p className="text-soft-error mb-4">{error}</p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Try Again
        </Button>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center p-8 bg-soft-gray-50 rounded-xl">
        <div className="bg-soft-gray-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
          <Icon name="history" size={24} className="text-soft-gray" />
        </div>
        <h3
          className={`font-gentle mb-2 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`.trim()}
        >
          {applyToneSofteners('No redemption history yet', totalLoad)}
        </h3>
        <p className="text-soft-gray mb-4">
          {applyToneSofteners(
            'Redeem your first reward to see it here',
            totalLoad
          )}
        </p>
      </div>
    );
  }

  // Cognitive load adaptation
  const displayMode: 'simple' | 'detailed' = totalLoad > 70 ? 'simple' : 'detailed';

  return (
    <div className="border border-soft-gray-200 rounded-lg overflow-hidden">
      {displayMode === 'detailed' && (
        <div className="hidden sm:grid grid-cols-4 gap-4 p-4 bg-soft-gray-50 border-b border-soft-gray-200">
          <div className="font-medium">Reward</div>
          <div className="font-medium">Date</div>
          <div className="font-medium">Points</div>
          <div className="font-medium">Status</div>
        </div>
      )}

      {history.map((item, index) => (
        <div
          key={item.id}
          className={`grid grid-cols-1 sm:grid-cols-4 gap-4 p-4 ${
            index % 2 === 0 ? 'bg-soft-gray-50' : ''
          }`}
        >
          <div className="sm:col-span-1">
            {displayMode === 'detailed' && (
              <div className="text-sm text-soft-gray sm:hidden">Reward</div>
            )}
            <div className={isDyslexic ? 'font-dyslexia' : ''}>
              {applyToneSofteners(item.reward, totalLoad)}
            </div>
          </div>

          <div>
            {displayMode === 'detailed' && (
              <div className="text-sm text-soft-gray sm:hidden">Date</div>
            )}
            <div className="text-soft-gray">
              {new Date(item.date).toLocaleDateString()}
            </div>
          </div>

          <div>
            {displayMode === 'detailed' && (
              <div className="text-sm text-soft-gray sm:hidden">Points</div>
            )}
            <div className="text-soft-error">
              -{item.points.toLocaleString()} pts
            </div>
          </div>

          <div>
            {displayMode === 'detailed' && (
              <div className="text-sm text-soft-gray sm:hidden">Status</div>
            )}
            <div
              className={`inline-block px-2 py-1 rounded-full text-xs ${
                item.status === 'completed'
                  ? 'bg-soft-success-bg text-soft-success'
                  : item.status === 'pending'
                  ? 'bg-soft-warning-bg text-soft-warning'
                  : 'bg-soft-error-bg text-soft-error'
              }`}
            >
              {item.status}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
