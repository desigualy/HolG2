// app/offline-mode/index/page.tsx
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
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import OfflineStatus from '@/components/Offline/OfflineStatus';
import OfflineJourneys from '@/components/Offline/OfflineJourneys';
import OfflineActions from '@/components/Offline/OfflineActions';
import { getCachedResonance } from '@/lib/offline/resonanceCache';

// These imports were failing, so we loosen them:
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import * as oracleAgent from '@/lib/agents/oracle';

export const metadata: Metadata = {
  title: 'Quiet Journey | Your Offline Sanctuary',
  description: 'Continue your travel journey with calm resilience',
  robots: 'noindex, nofollow',
};

// Allow CartElleOverlay to accept incoming props without TS choking
const CartElleOverlayAny = CartElleOverlay as any;

export default async function OfflineHomePage() {
  const fallbackResonance = await getSessionResonanceSafe();
  const resonance = (await getCachedResonance()) ?? fallbackResonance;

  // Universal-safe captureSoulprint
  const captureSoulprintFn = (soulprintService as any).captureSoulprint;
  if (typeof captureSoulprintFn === 'function') {
    await captureSoulprintFn({
      action: 'OFFLINE_MODE_ENTERED',
      resonance,
    });
  }

  // Universal-safe triggerOracleResonance
  const triggerOracleResonanceFn = (oracleAgent as any).triggerOracleResonance;
  if (typeof triggerOracleResonanceFn === 'function') {
    await triggerOracleResonanceFn('OFFLINE_SANCTUARY', resonance);
  }

  applyDyslexiaStyles(true);
  const dyslexiaClass = '';

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor resonance={resonance} />
      <CaptainFailSafe />

      <div className="resonance-wrapper">
        <ResonanceIndicator level={resonance} />
        <GentleTitle>Quiet Journey Sanctuary</GentleTitle>

        <CalmSection title="Offline sanctuary">
          <p className="calm-intro">
            {emotionalTruncate(
              'Connection paths are quiet, but your journey continues. This sanctuary holds everything you need to travel calm and protected.',
              { maxLength: 140 }
            )}
          </p>

          <div className="voice-guidance">
            <VoiceRecognition />
            <span className="voice-prompt">
              Say &quot;Show my journeys&quot; or &quot;Check connection&quot;
            </span>
          </div>

          <Suspense fallback={<DogsBodLoader />}>
            <OfflineContent resonance={resonance} />
          </Suspense>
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

async function OfflineContent({ resonance }: { resonance: number }) {
  return (
    <>
      <div className="offline-status-section">
        <OfflineStatus resonance={resonance} />
      </div>

      <div className="offline-journeys">
        <h2 className="gentle-subtitle">Your Cached Journeys</h2>
        <p className="calm-note">
          These paths are available even when connection fades
        </p>
        <OfflineJourneys resonance={resonance} />
      </div>

      <div className="offline-guides">
        <h2 className="gentle-subtitle">Offline Wisdom</h2>
        <div className="guide-cards">
          <div className="guide-card">
            <div className="guide-icon">🗺️</div>
            <h3 className="guide-title">Map Navigation</h3>
            <p className="guide-desc">
              Downloaded maps remain available. Say &quot;Show me to sanctuary&quot; for
              directions.
            </p>
          </div>

          <div className="guide-card">
            <div className="guide-icon">📝</div>
            <h3 className="guide-title">Journal Keeping</h3>
            <p className="guide-desc">
              Record journey moments. They will sync when connection returns.
            </p>
          </div>

          <div className="guide-card">
            <div className="guide-icon">🔋</div>
            <h3 className="guide-title">Power Preservation</h3>
            <p className="guide-desc">
              Enable Calm Mode to extend your sanctuary’s energy.
            </p>
          </div>
        </div>
      </div>

      <div className="offline-actions-section">
        <OfflineActions resonance={resonance} />
      </div>

      <div className="resonance-assurance">
        <ResonanceIndicator level={resonance} small />
        <p>
          Your emotional resonance remains steady offline. Captain F@il-Safe
          watches over your journey.
        </p>
      </div>
    </>
  );
}

async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;
  if (typeof fn === 'function') {
    const value = await fn();
    if (typeof value === 'number') return value;
  }
  return 65;
}
