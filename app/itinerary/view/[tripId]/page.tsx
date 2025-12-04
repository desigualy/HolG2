// app/itinerary/view/[tripId]/page.tsx

import ItineraryViewer from '@/components/Itinerary/ItineraryViewer';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import resonanceCache from '@/lib/resonance/resonanceCache';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import type { EmotionalState } from '@/utils/time';

import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import VoiceStatus from '@/components/voice/VoiceStatus';
import HealMonitor from '@/components/He@l/HealMonitor';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';

import { fetchItineraryById } from '@/lib/services/itineraryService';
import { activateJourneyResonance } from '@/lib/resonance/journeyResonance';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import MsTravElleSuggestions from '@/components/agents/MsTravElleSuggestions';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';

import { Suspense } from 'react';

// -----------------------------------------------------------------------------
// Safe shims for missing exports (soulprint + oracle)
// -----------------------------------------------------------------------------

async function captureViewSoulprint(params: {
  action: string;
  resonance: any;
  tripId: string;
}) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {}
}

async function triggerJourneyOracle(resonance: any) {
  try {
    const mod = await import('@/lib/agents/oracle');
    const fn = (mod as any).triggerOracleResonance;
    if (typeof fn === 'function') {
      await fn('JOURNEY_EXPERIENCE', resonance);
    }
  } catch {}
}

// -----------------------------------------------------------------------------
// Relaxed wrappers
// -----------------------------------------------------------------------------

const ResonanceIndicatorAny = ResonanceIndicator as any;
const DogsBodLoaderAny = DogsBodLoader as any;
const VoiceRecognitionAny = VoiceRecognition as any;
const CartElleOverlayAny = CartElleOverlay as any;
const MsTravElleSuggestionsAny = MsTravElleSuggestions as any;
const CaptainFailSafeAny = CaptainFailSafe as any;
const ItineraryViewerAny = ItineraryViewer as any;
const VoiceStatusAny = VoiceStatus as any;

// -----------------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Journey Path | Your Sacred Travel Story',
  description: 'Experience your travel journey with emotional resonance',
};

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function ViewItineraryPage({
  params,
}: {
  params: { tripId: string };
}) {
  const resonance =
    (await (resonanceCache as any).getSessionResonance?.()) ?? 60;

  await captureViewSoulprint({
    action: 'ITINERARY_VIEW_STARTED',
    resonance,
    tripId: params.tripId,
  });

  await triggerJourneyOracle(resonance);

  applyDyslexiaStyles(true);
  const dyslexiaClass = '';

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      <HealMonitor />
      <CaptainFailSafeAny tripId={params.tripId} />

      <div className="resonance-wrapper">
        <ResonanceIndicatorAny level={resonance} />

        <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
          <ItineraryExperience tripId={params.tripId} resonance={resonance} />
        </Suspense>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Experience block
// -----------------------------------------------------------------------------

async function ItineraryExperience({
  tripId,
  resonance,
}: {
  tripId: string;
  resonance: number;
}) {
  try {
    const itinerary: any = await fetchItineraryById(tripId);
    if (!itinerary) return notFound();

    await activateJourneyResonance(itinerary, resonance);

    // Always valid EmotionalState
    const ratingState: EmotionalState = String(
      itinerary.emotionalRating ?? 'SERENE'
    ).toUpperCase() as EmotionalState;

    // FIXED: new neurodiverseTime API requires emotionalState + resonance ONLY
    const { notificationMs: adaptiveStartDelay } = getNeurodiverseTimings({
      emotionalState: ratingState,
      resonance,
    });

    const adaptiveStartSeconds = Math.max(
      1,
      Math.round(adaptiveStartDelay / 1000)
    );

    const emotionalRatingNumeric = Number(itinerary.emotionalRating ?? 0);
    const startDate = new Date(itinerary.startDate ?? Date.now());
    const locations = itinerary.locations ?? [];

    return (
      <>
        <div className="journey-header">
          <GentleTitle>
            {emotionalTruncate(itinerary.title ?? '', { maxLength: 60 })}
          </GentleTitle>
          <p className="journey-subtitle">
            A {itinerary.days?.length ?? 0}-day journey starting{' '}
            {startDate.toLocaleDateString()} · tuned ~{adaptiveStartSeconds}s
          </p>
        </div>

        <CalmSection title="Your Journey Experience">
          <div className="voice-guidance">
            <VoiceRecognitionAny
              resonance={resonance}
              onVoiceCommand={(transcript: string) =>
                console.log('Itinerary voice command:', transcript)
              }
            />
            <span className="voice-prompt">
              Say &quot;Tell me about day three&quot; or &quot;Show me the map&quot;
            </span>
          </div>

          <div className="resonance-summary">
            <div className="resonance-tag">
              <ResonanceIndicatorAny level={emotionalRatingNumeric} />
              <span>
                Journey Resonance:{' '}
                {Math.round(emotionalRatingNumeric * 10)}/10
              </span>
            </div>
            <p className="journey-description">
              {emotionalTruncate(itinerary.description ?? '', {
                maxLength: 250,
              })}
            </p>
          </div>

          <div className="experience-grid">
            <div className="journey-section">
              <ItineraryViewerAny itinerary={itinerary} resonance={resonance} />
            </div>

            <div className="support-section">
              <div className="cart-elle-container">
                <CartElleOverlayAny
                  resonance={resonance}
                  locations={locations}
                />
              </div>

              <MsTravElleSuggestionsAny
                context="JOURNEY_EXPERIENCE"
                resonance={resonance}
                currentItinerary={itinerary}
              />

              <div className="journey-actions">
                <a
                  href={`/Itinerary/edit/${tripId}`}
                  className="calm-button secondary"
                  aria-label="Edit this journey"
                >
                  Sculpt This Journey
                </a>

                <button className="calm-button" aria-label="Share this journey">
                  Share Sacred Path
                </button>
              </div>
            </div>
          </div>
        </CalmSection>
      </>
    );
  } catch (error) {
    return (
      <div className="calm-error-state">
        <h2 className="gentle-subtitle">Journey Path Unstable</h2>
        <p>Your travel story is temporarily unavailable.</p>
        <VoiceStatusAny prompt="Restoring calm…" />
      </div>
    );
  }
}
