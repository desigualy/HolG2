// app/Offline/fallback/page.tsx
'use client';

import { useEffect } from 'react';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useTripStorage } from '@/hooks/offline/useTripStorage';
import { useSyncRetry } from '@/hooks/offline/useSyncRetry';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import EmotionalCard from '@/components/ui/EmotionalCard';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';
import HealMonitor from '@/components/He@l/HealMonitor';
import TripList from '@/components/Offline/TripList';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

// loosen EmotionalCard typing so we can use children layout
const EmotionalCardAny = EmotionalCard as any;

// simple local palette builder instead of resonancePalette import
function buildPalette(resonance: number) {
  const clamped = Math.max(0, Math.min(100, resonance));
  const t = clamped / 100;

  const background = `hsl(${220 - 10 * t}, 40%, ${10 + 8 * t}%)`;
  const text = '#e5e7eb';
  const primary = `hsl(${40 + 10 * t}, 85%, ${60 - 5 * t}%)`;

  return { background, text, primary };
}

export default function OfflineFallback() {
  // Emotional resonance context (cast to any to avoid type drift across refactors)
  const emotional = useEmotionalResonance() as any;
  const resonanceLevel: number = emotional?.resonanceLevel ?? 60;

  // Accessibility / cognitive context
  const cognitive = useCognitiveLoad() as any;
  const cognitiveLevel: number =
    cognitive?.cognitiveLoad ?? cognitive?.level ?? 50;

  // Offline data hooks – align with actual hook shape (offlineTrips + syncing + error)
  const tripState = useTripStorage() as any;
  const offlineTrips = (tripState?.offlineTrips as any[]) ?? [];
  const syncing: boolean = tripState?.syncing ?? false;
  const error: string | null = tripState?.error ?? null;

  // Sync retry hook – align with status + startSyncRetry API
  const syncState = useSyncRetry() as any;
  const status: string = syncState?.status ?? 'idle';
  const startSyncRetry: () => void = syncState?.startSyncRetry ?? (() => {});
  const isRetrying = status === 'retrying';

  // Apply dyslexia-friendly styles once on mount
  useEffect(() => {
    applyDyslexiaStyles(true);
  }, []);

  const palette = buildPalette(resonanceLevel);
  const fontScale = cognitiveLevel > 60 ? 1.1 : 1.0;

  return (
    <div
      className="min-h-screen p-4 transition-all duration-700"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        fontSize: `${fontScale}rem`,
        lineHeight: cognitiveLevel > 60 ? '2.2' : '1.8',
      }}
    >
      {/* HealMonitor currently typed without a resonance prop */}
      <HealMonitor />

      <div className="max-w-4xl mx-auto">
        <GentleTitle className="mb-6 pt-4">
          Gentle Travel Companion
        </GentleTitle>

        <CalmSection title="Offline Sanctuary">
          <div className="mb-8 p-6 rounded-xl">
            <h2 className="text-2xl font-calm mb-4">
              {isRetrying ? 'Reconnecting…' : 'Offline Sanctuary'}
            </h2>

            <p className="mb-4 leading-relaxed">
              You&apos;re in a safe space. Your travel plans are preserved and
              will reconnect when paths open again.
            </p>

            <div className="flex flex-wrap gap-3 mt-5">
              <button
                onClick={startSyncRetry}
                disabled={isRetrying}
                className={`px-5 py-3 rounded-full transition-all ${
                  isRetrying
                    ? 'bg-gray-300 cursor-not-allowed'
                    : 'bg-amber-100 hover:bg-amber-200'
                }`}
                style={{ color: palette.primary }}
                aria-label="Attempt reconnection"
              >
                {isRetrying ? 'Trying…' : 'Try Connection'}
              </button>

              <div className="self-center text-sm italic opacity-80">
                Status: {status || 'idle'}
              </div>
            </div>
          </div>
        </CalmSection>

        {/* Emotion card wrapper – now using any-typed version */}
        <div className="mb-8 overflow-hidden">
          <EmotionalCardAny tone="calm">
            <h3 className="text-xl font-calm mb-4 p-4 border-b border-white/10">
              Your Protected Travel Plans
            </h3>

            {syncing ? (
              <div className="text-center py-12">
                <DogsBodLoader />
                <p className="mt-4">Loading your safe journeys…</p>
              </div>
            ) : error ? (
              <div className="p-6 text-center">
                <p className="text-rose-300 mb-2">
                  Protection temporarily unavailable
                </p>
                <p className="text-sm">
                  Your plans will be re-sheltered automatically when connection
                  returns.
                </p>
              </div>
            ) : offlineTrips.length > 0 ? (
              <TripList trips={offlineTrips} />
            ) : (
              <div className="p-6 text-center">
                <p>No protected journeys found.</p>
                <p className="text-sm mt-2">
                  Future trips will automatically shelter here when connection
                  fades.
                </p>
              </div>
            )}
          </EmotionalCardAny>
        </div>

        <div className="text-center text-sm mt-12 pb-8 opacity-75">
          <p>HolidayGo Sanctuary System v2.4</p>
          <p>Resonance Level: {resonanceLevel.toFixed(1)}</p>
        </div>
      </div>
    </div>
  );
}
