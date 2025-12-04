// app/Profile/rewards/EarningOpportunities.tsx
'use client';

import * as rewardsService from '@/services/rewardsService';
import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useState, useEffect } from 'react';
import { useToast } from '@/components/toast/useToast';

// -----------------------------------------------------------------------------
// Local Struct Type (fallback for missing exported type)
// -----------------------------------------------------------------------------
type EarningOpportunity = {
  id: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  activated?: boolean;
};

// -----------------------------------------------------------------------------
// Safe loader (resolves whichever function exists in rewardsService)
// -----------------------------------------------------------------------------
async function loadOpportunitiesSafe(userId: string): Promise<EarningOpportunity[]> {
  const fn =
    (rewardsService as any).fetchEarningOpportunities ||
    (rewardsService as any).getEarningOpportunities ||
    (rewardsService as any).listEarningOps;

  if (typeof fn === 'function') {
    const data = await fn(userId);
    return data as EarningOpportunity[];
  }

  return [];
}

// -----------------------------------------------------------------------------
// Local Icon Renderer
// -----------------------------------------------------------------------------
function Icon({
  name,
  size = 20,
  className = '',
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <span
      className={`inline-block text-center ${className}`}
      style={{ width: size, height: size }}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------
interface EarningOpportunitiesProps {
  userId: string;
  cognitiveLoad: number;
}

export default function EarningOpportunities({
  userId,
  cognitiveLoad,
}: EarningOpportunitiesProps) {
  const [opportunities, setOpportunities] = useState<EarningOpportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const totalLoad = cognitiveLoad + currentLoad;

  const { showSuccess, showError } = useToast();

  // ---------------------------------------------------------------------------
  // Load data
  // ---------------------------------------------------------------------------
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const data = await loadOpportunitiesSafe(userId);
        setOpportunities(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load opportunities');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  // ---------------------------------------------------------------------------
  // Activation handler
  // ---------------------------------------------------------------------------
  const handleActivate = async (id: string) => {
    try {
      showSuccess('Opportunity Activated!', 'Complete the task to earn points');

      setOpportunities((prev) =>
        prev.map((opp) =>
          opp.id === id ? { ...opp, activated: true } : opp
        )
      );
    } catch (error) {
      showError('Activation Failed', 'Please try again later');
    }
  };

  // ---------------------------------------------------------------------------
  // Loading skeleton
  // ---------------------------------------------------------------------------
  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="flex items-center gap-4 animate-pulse">
            <div className="w-12 h-12 bg-soft-gray-100 rounded-full"></div>
            <div className="flex-1">
              <div className="h-4 bg-soft-gray-100 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-soft-gray-100 rounded w-1/2"></div>
            </div>
            <div className="h-8 bg-soft-gray-100 rounded-lg w-20"></div>
          </div>
        ))}
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Error state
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
  // Render list
  // ---------------------------------------------------------------------------
  return (
    <div className="space-y-4">
      {opportunities.map((opportunity) => (
        <div
          key={opportunity.id}
          className={`flex items-center gap-4 p-4 rounded-lg ${
            opportunity.activated
              ? 'bg-soft-success-bg border border-soft-success-border'
              : 'bg-soft-gray-50'
          }`}
        >
          <div className="bg-soft-gray-200 w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0">
            <Icon name={opportunity.icon} size={24} className="text-soft-gray" />
          </div>

          <div className="flex-1 min-w-0">
            <h4
              className={`font-medium truncate ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              {applyToneSofteners(opportunity.title, totalLoad)}
            </h4>

            <p
              className={`text-soft-gray text-sm truncate ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              {applyToneSofteners(opportunity.description, totalLoad)}
            </p>
          </div>

          <div className="flex flex-col items-end gap-1">
            <div className="bg-soft-accent-bg text-soft-accent px-2 py-1 rounded-full text-sm whitespace-nowrap">
              +{opportunity.points} pts
            </div>

            <Button
              size="sm"
              variant={opportunity.activated ? 'outline' : 'default'}
              className="whitespace-nowrap"
              disabled={opportunity.activated}
              onClick={() => handleActivate(opportunity.id)}
            >
              {opportunity.activated ? 'Activated' : 'Activate'}
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
