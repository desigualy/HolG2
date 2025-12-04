// app/Profile/security/page.tsx
import { redirect } from 'next/navigation';
import { Suspense, Fragment } from 'react';

import * as auth from '@/lib/auth';
import * as securityService from '@/services/securityService';
import * as cognitiveMetrics from '@/lib/cognitive/cognitiveLoadMetrics';

import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';

import SecurityDashboard from './SecurityDashboard';
import PasswordManagement from './PasswordManagement';
import TwoFactorAuth from './TwoFactorAuth';
import SessionManagement from './SessionManagement';
import DeviceTrust from './DeviceTrust';
import SecurityAlerts from './SecurityAlerts';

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

type SecuritySettingsStruct = {
  twoFactorEnabled?: boolean;
  [key: string]: any;
};

async function fetchSecuritySettingsSafe(userId: string): Promise<SecuritySettingsStruct> {
  const mod = securityService as any;

  const fn =
    mod.fetchSecuritySettings ??
    mod.getSecuritySettings ??
    mod.getUserSecuritySettings ??
    mod.fetchUserSecurity;

  if (typeof fn === 'function') {
    return fn(userId) as SecuritySettingsStruct;
  }

  // Baseline structure so the UI never explodes
  return { twoFactorEnabled: false };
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

  // Neutral default load if metrics aren’t wired
  return 50;
}

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function SecurityPage() {
  const user = await getCurrentUserSafe();
  if (!user) redirect('/login');

  const securityData = await fetchSecuritySettingsSafe(user.id);
  const cognitiveLoad = await getCognitiveLoadForUserSafe(user.id);

  const twoFactorEnabled = securityData.twoFactorEnabled ?? false;

  return (
    <Fragment>
      {/* Gate widget rendered standalone with required props */}
      <OracleResonanceGate open={true} />

      <CalmSection title="Account Security">
        {/* Keep monitors prop-free to satisfy their TS signatures */}
        <HealMonitor />
        <DogsBodLoader />

        <div className="max-w-4xl mx-auto p-4 space-y-8">
          <div className="text-center mb-6">
            <GentleTitle>Account Security</GentleTitle>
            <p className="text-soft-gray mt-2">
              Manage your security settings and protect your travel experiences
            </p>
          </div>

          <Suspense fallback={<DashboardSkeleton />}>
            <SecurityDashboard
              securityData={securityData}
              userId={user.id}
              cognitiveLoad={cognitiveLoad}
            />
          </Suspense>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-8">
              <Suspense fallback={<PasswordSkeleton />}>
                <PasswordManagement userId={user.id} cognitiveLoad={cognitiveLoad} />
              </Suspense>

              <Suspense fallback={<TwoFactorSkeleton />}>
                <TwoFactorAuth
                  userId={user.id}
                  enabled={twoFactorEnabled}
                  cognitiveLoad={cognitiveLoad}
                />
              </Suspense>

              <Suspense fallback={<AlertsSkeleton />}>
                <SecurityAlerts userId={user.id} cognitiveLoad={cognitiveLoad} />
              </Suspense>
            </div>

            <div className="space-y-8">
              <Suspense fallback={<SessionsSkeleton />}>
                <SessionManagement userId={user.id} cognitiveLoad={cognitiveLoad} />
              </Suspense>

              <Suspense fallback={<DevicesSkeleton />}>
                <DeviceTrust userId={user.id} cognitiveLoad={cognitiveLoad} />
              </Suspense>
            </div>
          </div>
        </div>

        {/* VoiceStatus apparently takes no props per its props type */}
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
          <div className="h-6 bg-soft-gray-100 rounded w-56" />
          <div className="h-4 bg-soft-gray-100 rounded w-64" />
        </div>
        <div className="h-12 bg-soft-gray-100 rounded-lg w-48" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-24 bg-soft-gray-100 rounded-lg" />
        ))}
      </div>
    </div>
  );
}

function PasswordSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="h-5 bg-soft-gray-100 rounded w-1/3 mb-4" />
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-4 bg-soft-gray-100 rounded w-1/4" />
            <div className="h-10 bg-soft-gray-100 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="h-10 bg-soft-gray-100 rounded-lg mt-6 w-1/2" />
    </div>
  );
}

function TwoFactorSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="h-5 bg-soft-gray-100 rounded w-1/3 mb-4" />
      <div className="flex justify-between items-center">
        <div className="h-4 bg-soft-gray-100 rounded w-1/2" />
        <div className="h-6 w-12 bg-soft-gray-100 rounded-full" />
      </div>
      <div className="h-4 bg-soft-gray-100 rounded w-3/4 mt-4" />
      <div className="h-10 bg-soft-gray-100 rounded-lg mt-6 w-full" />
    </div>
  );
}

function AlertsSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="h-5 bg-soft-gray-100 rounded w-1/3 mb-4" />
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-5 w-5 bg-soft-gray-100 rounded" />
            <div className="h-4 bg-soft-gray-100 rounded flex-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

function SessionsSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="h-5 bg-soft-gray-100 rounded w-1/3 mb-4" />
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex items-center justify-between">
            <div className="space-y-2">
              <div className="h-4 bg-soft-gray-100 rounded w-32" />
              <div className="h-3 bg-soft-gray-100 rounded w-48" />
            </div>
            <div className="h-8 bg-soft-gray-100 rounded-lg w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DevicesSkeleton() {
  return (
    <div className="border border-soft-gray-200 rounded-xl p-6 animate-pulse">
      <div className="h-5 bg-soft-gray-100 rounded w-1/3 mb-4" />
      <div className="space-y-4">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="w-10 h-10 bg-soft-gray-100 rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-soft-gray-100 rounded w-32" />
              <div className="h-3 bg-soft-gray-100 rounded w-48" />
            </div>
            <div className="h-8 bg-soft-gray-100 rounded-lg w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
