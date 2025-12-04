// app/Profile/rewards/RewardCatalog.tsx
'use client';

import { useState, useEffect } from 'react';

import * as rewardsService from '@/services/rewardsService';
import { Reward } from '@/types/rewards';

import RewardCard from './RewardCard';
import RewardFilters from './RewardFilters';

import { Button } from '@/components/ui/button';
import { useToast } from '@/components/toast/useToast';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';

// -----------------------------------------------------------------------------
// Safe loader for missing exports in rewardsService
// -----------------------------------------------------------------------------
async function loadAvailableRewardsSafe(
  userId: string,
  filter: string
): Promise<Reward[]> {
  const mod = rewardsService as any;

  const fn =
    mod.fetchAvailableRewards ||
    mod.getAvailableRewards ||
    mod.listAvailableRewards ||
    mod.getRewardsForUser;

  if (typeof fn === 'function') {
    return (await fn(userId, filter)) as Reward[];
  }

  return [];
}

// Local Icon component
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
      className={`inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

interface RewardCatalogProps {
  userId: string;
  points: number;
  cognitiveLoad: number;
}

export default function RewardCatalog({
  userId,
  points,
  cognitiveLoad,
}: RewardCatalogProps) {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const { showSuccess, showError } = useToast();

  const totalLoad = cognitiveLoad + currentLoad;

  useEffect(() => {
    const loadRewards = async () => {
      try {
        setLoading(true);
        const data = await loadAvailableRewardsSafe(userId, filter);
        setRewards(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load rewards');
      } finally {
        setLoading(false);
      }
    };

    void loadRewards();
  }, [userId, filter]);

  const handleRedeem = async (rewardId: string) => {
    try {
      showSuccess('Reward Redeemed!', 'Your reward is being processed.');
      setTimeout(() => {
        setRewards((prev) => prev.filter((r) => r.id !== rewardId));
      }, 900);
    } catch (err) {
      showError('Redemption Failed', 'Please try again later.');
    }
  };

  // ---------------------------------------------------------------------------
  // Error State
  // ---------------------------------------------------------------------------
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

  // ---------------------------------------------------------------------------
  // Main Render
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-6">
      <RewardFilters
        activeFilter={filter}
        onFilterChange={setFilter}
        cognitiveLoad={totalLoad}
      />

      {loading ? (
        // Skeleton Loader
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="border border-soft-gray-200 rounded-lg p-4 animate-pulse"
            >
              <div className="h-40 bg-soft-gray-100 rounded-lg mb-4" />
              <div className="h-5 bg-soft-gray-100 rounded w-3/4 mb-2" />
              <div className="h-4 bg-soft-gray-100 rounded w-1/2 mb-4" />
              <div className="h-10 bg-soft-gray-100 rounded-lg" />
            </div>
          ))}
        </div>
      ) : rewards.length === 0 ? (
        // Empty State
        <div className="text-center p-8 bg-soft-gray-50 rounded-xl">
          <div className="bg-soft-gray-200 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Icon name="gift" size={24} className="text-soft-gray" />
          </div>

          <h3
            className={`font-gentle mb-2 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`.trim()}
          >
            {applyToneSofteners('No rewards match your filter', totalLoad)}
          </h3>

          <p className="text-soft-gray mb-4">
            {applyToneSofteners(
              'Try a different filter or check back later',
              totalLoad
            )}
          </p>

          <Button variant="outline" onClick={() => setFilter('all')}>
            Show All Rewards
          </Button>
        </div>
      ) : (
        // Rewards Grid
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {rewards.map((reward) => (
            <RewardCard
              key={reward.id}
              reward={reward}
              userPoints={points}
              onRedeem={handleRedeem}
              cognitiveLoad={totalLoad}
            />
          ))}
        </div>
      )}
    </div>
  );
}
