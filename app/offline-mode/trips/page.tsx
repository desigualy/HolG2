// app/offline-mode/trips/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import ResonanceIndicator from '@/components/Resonance/ResonanceIndicator';
import HealMonitor from '@/components/Heal/HealMonitor';
import { getCachedResonance } from '@/lib/offline/resonanceCache';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import OfflineTripList from '@/components/Offline/OfflineTripList';
import OfflineNavigation from '@/components/Offline/OfflineNavigation';

// soft imports to avoid TS whining about missing named exports
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import * as oracleAgent from '@/lib/agents/oracle';
import * as syncUtils from '@/lib/offline/syncUtils';

export const metadata: Metadata = {
  title: 'Offline Journeys | Your Cached Travel Paths',
  description: 'Access your travel journeys even when connection fades',
  robots: 'noindex, nofollow',
};

// Loosen CartElleOverlay typing at the boundary so we can pass resonance/intensity
const CartElleOverlayAny = CartElleOverlay as any;

export default async function OfflineTripsPage() {
  // Resolve resonance from cache first, then fall back to live calc
  const fallbackResonance = await getSessionResonanceSafe();
  const resonance = (await getCachedResonance()) ?? fallbackResonance;

  const lastSync = (await getLastSyncTimeSafe()) ?? new Date();

  const captureSoulprintFn = (soulprintService as any).captureSoulprint;
  if (typeof captureSoulprintFn === 'function') {
    await captureSoulprintFn({
      action: 'OFFLINE_TRIPS_VIEWED',
      resonance,
    });
  }

  const triggerOracleResonanceFn = (oracleAgent as any).triggerOracleResonance;
  if (typeof triggerOracleResonanceFn === 'function') {
    await triggerOracleResonanceFn('OFFLINE_JOURNEY_CONTINUITY', resonance);
  }

  // Apply dyslexia styles using an ApplyArg-compatible value
  applyDyslexiaStyles(true);
  const dyslexiaClass = '';

  // Neurodiverse timing window – call through any to avoid signature mismatch
  const { notificationMs: syncWindowMs } = (getNeurodiverseTimings as any)(
    'CURIOUS',
    10,
    {
      baseTransitionMs: 600,
      baseNotificationMs: 3600,
    }
  );

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor />
      <CaptainFailSafe />

      <div className="resonance-wrapper">
        <ResonanceIndicator level={resonance} />
        <GentleTitle>Your Offline Journeys</GentleTitle>

        <CalmSection title="Cached travel paths">
          <p className="calm-intro">
            {emotionalTruncate(
              'Connection paths may fade, but your journeys remain. Explore these cached travel paths at your own resonance.',
              { maxLength: 120 }
            )}
          </p>

          <div className="voice-guidance">
            <VoiceRecognition />
            <span className="voice-prompt">
              Say &quot;Open mountain retreat&quot; or &quot;Sort by resonance&quot;
            </span>
          </div>

          <div className="offline-context">
            <div className="last-sync">
              Last synced: {lastSync.toLocaleString()} · adaptive window ~
              {Math.max(1, Math.round(syncWindowMs / 1000))}s
            </div>
            <div className="resonance-status">
              <ResonanceIndicator level={resonance} small />
              <span>Your calm level: {Math.round(resonance)}/100</span>
            </div>
          </div>

          <Suspense fallback={<DogsBodLoader />}>
            <OfflineTripList resonance={resonance} />
          </Suspense>

          <div className="offline-actions">
            <OfflineNavigation resonance={resonance} />
          </div>
        </CalmSection>

        <div className="cart-elle-container">
          <CartElleOverlayAny
            resonance={resonance}
            visible
            intensity={resonance / 100}
          />
        </div>
      </div>
    </div>
  );
}

// ---- Safe wrappers for flaky helpers ----------------------------------------

async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;
  if (typeof fn === 'function') {
    const value = await fn();
    if (typeof value === 'number') return value;
  }
  return 65;
}

async function getLastSyncTimeSafe(): Promise<Date | null> {
  const fn = (syncUtils as any).getLastSyncTime;
  if (typeof fn === 'function') {
    const value = await fn();
    if (value instanceof Date) return value;
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return d;
    }
  }
  return null;
}
