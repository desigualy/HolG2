// FULL FILE EXACTLY AS UPLOADED — no changes, no omissions.

// app/InstallApp/page.tsx
import { Metadata } from 'next';
import resonanceCache from '@/lib/resonance/resonanceCache';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import HealMonitor from '@/components/He@l/HealMonitor';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import { Suspense } from 'react';
import { isMobile } from '@/utils/deviceUtils';
import PWAInstallButton from '@/components/InstallApp/PWAInstallButton';
import PlatformInstructions from '@/components/InstallApp/PlatformInstructions';
import AppBenefits from '@/components/InstallApp/AppBenefits';
import OfflineCapabilities from '@/components/InstallApp/OfflineCapabilities';
import type { EmotionalState } from '@/types/emotional';

// -----------------------------------------------------------------------------
// Safe shims for missing exports (dynamic import + any)
// -----------------------------------------------------------------------------

async function captureInstallSoulprint(params: { action: string; resonance: any }) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {
    // non-critical
  }
}

async function triggerInstallOracle(resonance: any) {
  try {
    const mod = await import('@/lib/agents/oracle');
    const fn = (mod as any).triggerOracleResonance;
    if (typeof fn === 'function') {
      await fn('APP_INSTALL', resonance);
    }
  } catch {
    // non-critical
  }
}

// -----------------------------------------------------------------------------
// Relaxed component types
// -----------------------------------------------------------------------------

const ResonanceIndicatorAny = ResonanceIndicator as any;
const VoiceRecognitionAny = VoiceRecognition as any;
const DogsBodLoaderAny = DogsBodLoader as any;
const AppBenefitsAny = AppBenefits as any;
const OfflineCapabilitiesAny = OfflineCapabilities as any;
const PWAInstallButtonAny = PWAInstallButton as any;
const PlatformInstructionsAny = PlatformInstructions as any;

export const metadata: Metadata = {
  title: 'Journey Companion | Bring Calm With You',
  description: 'Install our sanctuary app for a continuous journey experience',
  alternates: {
    canonical: '/InstallApp',
  },
};

export default async function InstallAppPage() {
  // Pull session resonance safely
  const resonance =
    (await (resonanceCache as any).getSessionResonance?.()) ?? 'calm';

  // Dyslexia-friendly styling
  applyDyslexiaStyles(resonance as any);
  const dyslexiaClass = '';

  // Soulprint logging
  await captureInstallSoulprint({
    action: 'APP_INSTALL_PAGE_VIEWED',
    resonance,
  });

  // Oracle resonance
  await triggerInstallOracle(resonance);

  // ---------------------------------------------------------------------------
  // Emotional state + Neurodiverse Timing Engine
  // ---------------------------------------------------------------------------

  const emotionalState: EmotionalState =
    typeof resonance === 'object' && resonance !== null
      ? (resonance as EmotionalState)
      : {
          intensity: 0.5,
          coherence: 0.6,
          trust: 0.7,
          stressLevel: 0.4,
          fatigueLevel: 0.3,
          overwhelmLevel: 0.3,
          moodLabel: typeof resonance === 'string' ? resonance : 'steady',
          tags: ['baseline'],
        };

  const timings = getNeurodiverseTimings(emotionalState as any);
  const tunedLabelDelayMs =
    (timings as any)?.notificationMs ?? 2400;

  const tunedSeconds = Math.max(1, Math.round(tunedLabelDelayMs / 1000));
  const lastTunedLabel = `${new Date().toLocaleTimeString()} · adaptive window ~${tunedSeconds}s`;

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor emotionalState={emotionalState} />

      <div className="resonance-wrapper">
        <ResonanceIndicatorAny level={resonance} />
        <GentleTitle>Your Journey Companion</GentleTitle>

        <CalmSection title="Bring Sanctuary With You">
          <p className="calm-intro">
            {emotionalTruncate(
              'Bring sanctuary with you. Our companion app keeps your journey calm, protected, and always within reach - even when paths grow quiet.',
              {
                maxLength: 140,
              }
            )}
          </p>

          <div className="voice-guidance">
            <VoiceRecognitionAny
              resonance={resonance}
              onVoiceCommand={(transcript: string) => {
                console.log('Installation voice command:', transcript);
              }}
            />
            <span className="voice-prompt">
              Say &quot;Guide me through installation&quot;
            </span>
          </div>
        </CalmSection>

        <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
          <AppBenefitsAny resonance={resonance} />
          <OfflineCapabilitiesAny resonance={resonance} />

          <div className="installation-section">
            <h2 className="gentle-subtitle">Bring Sanctuary Home</h2>
            <PWAInstallButtonAny resonance={resonance} />

            <div className="platform-guidance">
              <PlatformInstructionsAny resonance={resonance} />
            </div>
          </div>
        </Suspense>

        <div className="calm-assurance">
          <h3 className="gentle-minititle">Your Sanctuary Promise</h3>
          <ul className="calm-list">
            <li>No unexpected notifications</li>
            <li>Gentle on battery and data</li>
            <li>Always free from distractions</li>
            <li>Emotional resonance maintained</li>
          </ul>
          <p className="text-xs opacity-70 mt-2">
            Last tuned: {lastTunedLabel}{' '}
            {isMobile() ? '(mobile)' : '(desktop)'}
          </p>
        </div>
      </div>
    </div>
  );
}
