// app/maintenance/page.tsx
import type { Metadata } from 'next';

import resonanceCache from '@/lib/resonance/resonanceCache';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import type { EmotionalState } from '@/utils/time';

import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import HealMonitor from '@/components/He@l/HealMonitor';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import ChAt from '@/components/agents/Ch@';
import MsTravElle from '@/components/agents/MsTravElle';

// We keep Suspense here to allow streaming-safe fallbacks
import { Suspense } from 'react';

// -----------------------------------------------------------------------------
// Safe shims for missing exports (soulprint, oracle, maintenance, Miss Triv)
// -----------------------------------------------------------------------------

async function captureMaintenanceSoulprint(params: {
  action: string;
  resonance: any;
}) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {
    // best-effort only
  }
}

async function getMaintenanceDetails() {
  try {
    const mod = await import('@/lib/services/maintenanceService');
    const fn = (mod as any).getMaintenanceDetails;
    if (typeof fn === 'function') return await fn();
  } catch {
    // swallow and let caller handle
  }
  return null;
}

async function getMaintenanceFallbackMessage(
  code: string,
  defaultMessage: string
): Promise<string> {
  try {
    const mod = await import('@/lib/agents/missTriv');
    const fn = (mod as any).getMaintenanceMessage;
    if (typeof fn === 'function') {
      const result = await fn(code);
      if (typeof result === 'string' && result.trim()) {
        return result;
      }
    }
  } catch {
    // ignore, we'll fall back
  }
  return defaultMessage;
}

// -----------------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Sanctuary Tending | Journey Paths Renewing',
  description:
    'Our sanctuary is being gently tended. Your journey paths are renewing.',
  robots: 'noindex, nofollow',
};

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function MaintenancePage() {
  // resonanceCache is an object – call its method if available
  const resonance =
    (await (resonanceCache as any).getSessionResonance?.()) ?? 'calm';

  // Capture maintenance entry in soulprint
  await captureMaintenanceSoulprint({
    action: 'MAINTENANCE_VIEW',
    resonance,
  });

  // Apply dyslexia styles globally; let helper decide scope
  applyDyslexiaStyles(true);

  const timings = getNeurodiverseTimings({
    phase: 'maintenance',
    emotionalState: 'calm' as EmotionalState,
  });

  return (
    <CalmSection title="We are tending the sanctuary">
      <HealMonitor />
      <ResonanceIndicator />

      <div className="max-w-5xl mx-auto p-4 space-y-10">
        <header className="text-center space-y-3">
          <GentleTitle>
            We&apos;re tending the sanctuary. Your paths are safe.
          </GentleTitle>
          <p className="text-sm opacity-80">
            During this tending, your previous journeys, saved searches, and
            emotional footprints are being carefully preserved.
          </p>

          <MsTravElleAny
            message="We are gently tuning the paths and checking every lantern."
            emotion="reassuring"
          />
        </header>

        <section className="grid gap-8 md:grid-cols-[minmax(0,2fr),minmax(0,1.25fr)] items-start">
          <div className="space-y-6">
            <StatusPanel timings={timings} resonance={resonance} />
            <OfflineExplanation />
          </div>

          <aside className="space-y-6">
            <VoicePanel resonance={resonance} />
          </aside>
        </section>

        <div className="mt-10 text-center text-xs opacity-70">
          <p>Estimated tending window: {timings.estimatedWindowLabel}</p>
          <p>We&apos;ll never rush when your journey paths are involved.</p>
        </div>
      </div>

      <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
        <MaintenanceContent resonance={resonance} />
      </Suspense>
    </CalmSection>
  );
}

// -----------------------------------------------------------------------------
// Inner content
// -----------------------------------------------------------------------------

async function MaintenanceContent({ resonance }: { resonance: any }) {
  let maintenanceInfo: unknown = null;
  let message: string | null = null;

  try {
    maintenanceInfo = await fetchMaintenanceDetails();
  } catch {
    message = await getMaintenanceFallbackMessage(
      'MAINTENANCE_ERROR',
      'The tending status is unclear.',
    );
  }

  if (!maintenanceInfo && !message) {
    message = 'The tending status is unclear.';
  }

  if (message) {
    return (
      <div className="calm-error">
        <p>{message}</p>
        <p>Your journey paths remain safe. Please check back shortly.</p>
      </div>
    );
  }

  return (
    <>
      <MaintenanceStatusAny
        resonance={resonance}
        maintenanceInfo={maintenanceInfo}
      />

      <div className="offline-resources">
        <h2 className="gentle-subtitle">Journeys You Can Still Walk</h2>
        <OfflineResourcesAny resonance={resonance} />
      </div>

      <div className="maintenance-actions">
        <button className="calm-button" aria-label="Notify me when ready">
          Whisper When Ready
        </button>
        <a
          href="/Contact"
          className="calm-button secondary"
          aria-label="Contact support"
        >
          Speak to Pathkeeper
        </a>
      </div>
    </>
  );
}

// -----------------------------------------------------------------------------
// Presentational helpers
// -----------------------------------------------------------------------------

type MaintenanceTimings = ReturnType<typeof getNeurodiverseTimings>;

function StatusPanel({
  timings,
  resonance,
}: {
  timings: MaintenanceTimings;
  resonance: string;
}) {
  return (
    <div className="calm-panel">
      <h2 className="gentle-subtitle mb-3">What&apos;s happening now?</h2>
      <p className="text-sm opacity-85 mb-4">
        Our systems are being tuned and checked so your future journeys feel
        smoother, safer, and kinder.
      </p>

      <ul className="text-sm space-y-2">
        <li>• Emotional resonance checks for saved trips.</li>
        <li>• Route safety and price signal realignment.</li>
        <li>• Accessibility and neurodiversity layouts being refined.</li>
      </ul>

      <div className="mt-4 text-xs opacity-70">
        <p>Current resonance: {resonance}</p>
        <p>Update pace: {timings.rhythmLabel}</p>
      </div>
    </div>
  );
}

function OfflineExplanation() {
  return (
    <div className="calm-panel secondary">
      <h2 className="gentle-subtitle mb-3">What you can do meanwhile</h2>
      <p className="text-sm opacity-85 mb-4">
        You can still plan in your notebook, talk with your people, and dream
        new paths. We&apos;ll be ready to catch your ideas once tending is
        complete.
      </p>

      <ul className="text-sm space-y-2">
        <li>• Note down places, dates, and people you want to travel with.</li>
        <li>• Reflect on what kind of journey you emotionally need next.</li>
        <li>• Gather stories from others about their favourite trips.</li>
      </ul>
    </div>
  );
}

function VoicePanel({ resonance }: { resonance: string }) {
  const voiceHint = emotionalTruncate(
    `You can still talk through your ideas out loud. Your current resonance is ${resonance}.`,
    160
  );

  return (
    <div className="calm-panel">
      <h2 className="gentle-subtitle mb-3">Talk it through</h2>
      <p className="text-sm opacity-85 mb-4">{voiceHint}</p>

      <VoiceRecognitionAny
        isListening={false}
        onStart={() => {
          // no-op shim; the real voice system may be offline here
        }}
        onStop={() => {
          // likewise, safe no-op
        }}
        transcript=""
      />

      <p className="mt-3 text-xs opacity-70">
        Your words won&apos;t be lost. When the sanctuary reopens, your intent
        still matters.
      </p>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Any-safe adapters
// -----------------------------------------------------------------------------

function DogsBodLoaderAny(props: any) {
  return <DogsBodLoader {...props} />;
}

function MaintenanceStatusAny(props: any) {
  // late-bound import to keep this page independent of admin panels
  const Component = require('@/components/admin/maintenance/MaintenanceStatus')
    .default;
  return <Component {...props} />;
}

function OfflineResourcesAny(props: any) {
  const Component = require('@/components/admin/maintenance/OfflineResources')
    .default;
  return <Component {...props} />;
}

function MsTravElleAny(props: any) {
  return <MsTravElle {...props} />;
}

function ChAtAny(props: any) {
  return <ChAt {...props} />;
}

function VoiceRecognitionAny(props: any) {
  return <VoiceRecognition {...props} />;
}
