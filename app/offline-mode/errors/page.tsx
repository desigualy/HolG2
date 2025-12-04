// app/offline-mode/errors/page.tsx
import type { Metadata } from 'next';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import ResonanceIndicator from '@/components/Resonance/ResonanceIndicator';
import HealMonitor from '@/components/Heal/HealMonitor';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import OfflineErrorGuide from '@/components/Offline/OfflineErrorGuide';
import { getCachedResonance } from '@/lib/offline/resonanceCache';

// soft imports for runtime helpers with flaky exports
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import * as oracleAgent from '@/lib/agents/oracle';

type PageProps = {
  searchParams?: {
    cause?: string;
  };
};

export const metadata: Metadata = {
  title: 'Connection Quiet | Offline Guidance',
  description: 'Gentle guidance when travel paths fall silent',
  robots: 'noindex, nofollow',
};

// Loosen CartElleOverlay typing at the boundary so we can pass resonance/intensity
const CartElleOverlayAny = CartElleOverlay as any;

export default async function OfflineErrorsPage({ searchParams }: PageProps) {
  const fallbackResonance = await getSessionResonanceSafe();
  const resonance = (await getCachedResonance()) ?? fallbackResonance;

  const errorCause = searchParams?.cause ?? 'generic';

  const captureSoulprintFn = (soulprintService as any).captureSoulprint;
  if (typeof captureSoulprintFn === 'function') {
    await captureSoulprintFn({
      action: 'OFFLINE_ERROR_VIEWED',
      resonance,
      metadata: {
        cause: errorCause,
      },
    });
  }

  const triggerOracleResonanceFn = (oracleAgent as any).triggerOracleResonance;
  if (typeof triggerOracleResonanceFn === 'function') {
    await triggerOracleResonanceFn('OFFLINE_ERROR_GUIDE', resonance);
  }

  // Apply dyslexia styles via ApplyArg-compatible boolean; ignore return (side-effect only)
  applyDyslexiaStyles(true);
  const dyslexiaClass = '';

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor resonance={resonance} />
      {/* CaptainFailSafe no longer receives a context prop */}
      <CaptainFailSafe />

      <div className="resonance-wrapper">
        {/* This variant of ResonanceIndicator expects a level prop */}
        <ResonanceIndicator level={resonance} />
        <GentleTitle>Connection Gently Paused</GentleTitle>

        {/* CalmSection requires a title prop */}
        <CalmSection title="Offline guidance">
          <p className="calm-intro">
            {emotionalTruncate(
              'Sometimes the outside world goes quiet. This space helps you understand what happened and how to continue your journey calmly.',
              { maxLength: 160 }
            )}
          </p>

          <div className="voice-guidance">
            {/* VoiceRecognition used bare to match its declared props */}
            <VoiceRecognition />
            <span className="voice-prompt">
              Say &quot;Explain what went wrong&quot; or &quot;Show offline journeys&quot;
            </span>
          </div>

          <div className="offline-error-guide-section">
            <OfflineErrorGuide errorCause={errorCause} resonance={resonance} />
          </div>
        </CalmSection>

        <div className="cart-elle-container">
          {/* Cart-Elle overlay with relaxed typing */}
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

// Local safe wrapper around whatever lib/emotional/resonanceCalculator exposes
async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;
  if (typeof fn === 'function') {
    const value = await fn();
    if (typeof value === 'number') return value;
  }
  // fallback baseline
  return 65;
}
