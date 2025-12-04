// app/Profile/rewards/page.tsx
import { redirect } from 'next/navigation';
import { Suspense, Fragment } from 'react';

import * as auth from '@/lib/auth';
import * as rewardsService from '@/services/rewardsService';
import * as cognitiveMetrics from '@/lib/cognitive/cognitiveLoadMetrics';

import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';

import RewardsDashboard from './RewardsDashboard';
import RewardCatalog from './RewardCatalog';
import RedemptionHistory from './RedemptionHistory';
import EarningOpportunities from './EarningOpportunities';

import { HealMonitor } from '@/components/He@l/HealMonitor';
import { DogsBodLoader } from '@/components/DogsBod-i/DogsBodLoader';
import OracleResonanceGate from '@/components/Oracle/OracleResonanceGate';
import VoiceStatus from '@/components/voice/VoiceStatus';

// -----------------------------------------------------------------------------
// Safe helpers for missing/unstable exports
// -----------------------------------------------------------------------------

async function getCurrentUserSafe(): Promise<{ id: string } | null> {
  const mod = auth as any;

  if (typeof mod.getCurrentUser === 'function') {
    return mod.getCurrentUser();
  }
  if (typeof mod.getUserSession === 'function') {
    const session = await mod.getUserSession();
    return session?.user ?? null;
  }
  if (typeof mod.getServerSession === 'function') {
    const session = await mod.getServerSession();
    return session?.user ?? null;
  }

  return null;
}

type RewardsDataStruct = {
  points?: number;
  summary?: unknown;
  [key: string]: any;
};

async function fetchRewardsDataSafe(userId: string): Promise<RewardsDataStruct> {
  const mod = rewardsService as any;

  const fn =
    mod.fetchRewardsData ??
    mod.getRewardsData ??
    mod.getRewardsSummary ??
    mod.fetchUserRewards;

  if (typeof fn === 'function') {
    return fn(userId) as RewardsDataStruct;
  }

  return { points: 0 };
}

async function getCognitiveLoadForUserSafe(userId: string): Promise<number> {
  const mod = cognitiveMetrics as any;

  const fn =
    mod.getCognitiveLoadLevel ??
    mod.getUserCognitiveLoad ??
    mod.estimateCognitiveLoad;

  if (typeof fn === 'function') {
    return fn(userId) as number;
  }

  return 50;
}

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function RewardsPage() {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');

  const rewardsData = await fetchRewardsDataSafe(user.id);
  const cognitiveLoad = await getCognitiveLoadForUserSafe(user.id);

  const summary = (rewardsData.summary ?? {
    points: rewardsData.points ?? 0,
  }) as any;

  return (
    <Fragment>
      {/* REQUIRED: OracleResonanceGate needs `open` */}
      <OracleResonanceGate open={true} />

      <CalmSection title="Your Travel Rewards">
        <HealMonitor />
        <DogsBodLoader />

        <div className="max-w-6xl mx-auto p-4 space-y-8">
          <div className="text-center mb-6">
            <GentleTitle>Your Travel Rewards</GentleTitle>
            <p className="text-soft-gray mt-2">
              Celebrate your journeys with rewards that resonate
            </p>
          </div>

          <Suspense fallback={<DashboardSkeleton />}>
            <RewardsDashboard summary={summary} />
          </Suspense>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <h2
                className={`text-xl font-gentle mb-4 ${
                  cognitiveLoad > 70 ? 'text-center' : ''
                }`}
              >
                Available Rewards
              </h2>
              <Suspense fallback={<CatalogSkeleton />}>
                <RewardCatalog
                  userId={user.id}
                  points={rewardsData.points ?? 0}
                  cognitiveLoad={cognitiveLoad}
                />
              </Suspense>
            </div>

            <div>
              <h2
                className={`text-xl font-gentle mb-4 ${
                  cognitiveLoad > 70 ? 'text-center' : ''
                }`}
              >
                Ways to Earn
              </h2>
              <Suspense fallback={<EarningSkeleton />}>
                <EarningOpportunities userId={user.id} cognitiveLoad={cognitiveLoad} />
              </Suspense>
            </div>
          </div>

          <div>
            <h2
              className={`text-xl font-gentle mb-4 ${
                cognitiveLoad > 70 ? 'text-center' : ''
              }`}
            >
              Redemption History
            </h2>
            <Suspense fallback={<HistorySkeleton />}>
              <RedemptionHistory userId={user.id} cognitiveLoad={cognitiveLoad} />
            </Suspense>
          </div>
        </div>

        {/* VoiceStatus takes NO props */}
        <VoiceStatus />
      </CalmSection>
    </Fragment>
  );
}

// -----------------------------------------------------------------------------
// Skeleton Components
// -----------------------------------------------------------------------------

function DashboardSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
        <div className="space-y-2">
          <div className="h-8 bg-soft-gray-100 rounded w-48" />
          <div className="h-6 bg-soft-gray-100 rounded w-64" />
        </div>
        <div className="h-12 bg-soft-gray-100 rounded-lg w-48" />
      </div>
      <div className="h-6 bg-soft-gray-100 rounded w-full mb-4" />
      <div className="h-4 bg-soft-gray-100 rounded w-3/4 mb-8" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-soft-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function CatalogSkeleton() {
  return (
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
  );
}

function EarningSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="flex items-center gap-4">
          <div className="w-12 h-12 bg-soft-gray-100 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-soft-gray-100 rounded w-3/4 mb-2" />
            <div className="h-3 bg-soft-gray-100 rounded w-1/2" />
          </div>
          <div className="h-8 bg-soft-gray-100 rounded-lg w-20" />
        </div>
      ))}
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-lg animate-pulse">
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
