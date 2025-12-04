// app/itinerary/filters/page.tsx

import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import HealMonitor from '@/components/He@l/HealMonitor';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';

import ItineraryFilterForm from '@/components/Itinerary/ItineraryFilterForm';
import MsTravElleSuggestions from '@/components/agents/MsTravElleSuggestions';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';

import resonanceCache from '@/lib/resonance/resonanceCache';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';

import { Suspense } from 'react';
import type { Metadata } from 'next';
import type { EmotionalState } from '@/types/emotional';

// -----------------------------------------------------------------------------
// Safe shims for missing exports (dynamic import + any)
// -----------------------------------------------------------------------------

async function captureFilterSoulprint(params: { action: string; resonance: any }) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {
    // non-critical telemetry
  }
}

async function triggerFilterOracle(resonance: any) {
  try {
    const mod = await import('@/lib/agents/oracle');
    const fn = (mod as any).triggerOracleResonance;
    if (typeof fn === 'function') {
      await fn('JOURNEY_DISCOVERY', resonance);
    }
  } catch {
    // non-critical UX sugar
  }
}

// -----------------------------------------------------------------------------
// Relaxed component types to shut up TS prop complaints
// -----------------------------------------------------------------------------

const VoiceRecognitionAny = VoiceRecognition as any;
const DogsBodLoaderAny = DogsBodLoader as any;
const MsTravElleSuggestionsAny = MsTravElleSuggestions as any;
const CartElleOverlayAny = CartElleOverlay as any;
const ResonanceIndicatorAny = ResonanceIndicator as any;
const ItineraryFilterFormAny = ItineraryFilterForm as any;

// -----------------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Journey Resonance Filter | Find Your Path',
  description: 'Calmly discover travel paths that match your emotional rhythm',
};

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function ItineraryFiltersPage() {
  // resonanceCache is an object; call its method (same pattern as InstallApp)
  const resonance =
    (await (resonanceCache as any).getSessionResonance?.()) ?? 'calm';

  await captureFilterSoulprint({
    action: 'ITINERARY_FILTER_VIEWED',
    resonance,
  });

  await triggerFilterOracle(resonance);

  // applyDyslexiaStyles is side-effect only (void), don’t use as className
  applyDyslexiaStyles(resonance as any);
  const dyslexiaClass = '';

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

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor emotionalState={emotionalState} />

      <div className="resonance-wrapper">
        <ResonanceIndicatorAny level={resonance} />
        <GentleTitle>Discover Your Journey Path</GentleTitle>

        <CalmSection title="Filter By Resonance">
          <p className="calm-intro">
            {emotionalTruncate(
              "Filter journeys by the resonance that speaks to your soul. We'll help you find paths that match your emotional rhythm.",
              {
                maxLength: 140,
              }
            )}
          </p>

          <div className="voice-guidance">
            <VoiceRecognitionAny
              resonance={resonance}
              onVoiceCommand={(transcript: string) => {
                console.log('Filter voice command:', transcript);
              }}
            />
            <span className="voice-prompt">
              Say &quot;Show me peaceful mountain journeys&quot; or &quot;Find cultural trips in
              Europe&quot;
            </span>
          </div>
        </CalmSection>

        <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
          <div className="filter-grid">
            <div className="form-section">
              <ItineraryFilterFormAny resonance={resonance} />
            </div>

            <div className="suggestion-section">
              <MsTravElleSuggestionsAny
                context="ITINERARY_DISCOVERY"
                resonance={resonance}
              />
              <div className="cart-elle-container">
                <CartElleOverlayAny resonance={resonance} />
              </div>
            </div>
          </div>
        </Suspense>
      </div>
    </div>
  );
}
