'use client';

import React, { useEffect, useState } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';
import { fetchCachedItineraries } from '@/lib/offline/offlineService';
import type { Itinerary } from '@/types/itinerary';
import { neurodiverseDate } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import ResonanceIndicator from '@/components/Resonance/ResonanceIndicator';

export interface OfflineJourneysProps {
  resonance: number;
}

/**
 * Client-only: shows cached itineraries + voice commands
 * - safe hooks, no browser APIs
 * - voice control: "refresh journeys"
 */
const OfflineJourneys: React.FC<OfflineJourneysProps> = ({ resonance }) => {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { transcript } = useVoiceProcessing();

  useEffect(() => {
    let isMounted = true;

    const loadCachedData = async () => {
      setIsLoading(true);
      try {
        const cachedItineraries = await fetchCachedItineraries();
        if (!isMounted) return;
        setItineraries(cachedItineraries || []);
      } catch (error) {
        if (isMounted) {
          triggerCalmNotification('Journey cache unavailable', resonance);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadCachedData();

    return () => {
      isMounted = false;
    };
  }, [resonance]);

  // Voice: “refresh journeys”
  useEffect(() => {
    if (!transcript) return;

    const lower = transcript.toLowerCase();
    if (lower.includes('refresh journeys') || lower.includes('reload journeys')) {
      window.location.reload();
    }
  }, [transcript]);

  if (isLoading) {
    return (
      <div className="calm-loading rounded-xl border border-white/10 bg-white/5 p-4 text-sm">
        <p>Gathering your journey paths…</p>
      </div>
    );
  }

  if (itineraries.length === 0) {
    return (
      <div className="calm-empty rounded-xl border border-dashed border-white/15 bg-white/5 p-4 text-sm">
        <p className="mb-2">No journeys cached yet.</p>
        <p className="text-white/70">
          Save itineraries while online and they’ll appear here for quiet travel.
        </p>
      </div>
    );
  }

  return (
    <div className="journey-grid grid gap-4">
      {itineraries.map((itinerary) => (
        <article
          key={itinerary.id}
          className="journey-card rounded-xl border border-white/10 bg-white/5 p-4 hover:bg-white/10 transition-colors"
        >
          <header className="journey-header mb-2 flex items-start justify-between gap-3">
            <h3 className="journey-title text-base font-semibold">
              {emotionalTruncate(itinerary.title ?? '', {
                maxLength: 40,
                preferSentenceBoundary: true,
              })}
            </h3>
            <div className="flex items-center gap-1 text-xs text-white/70">
              <ResonanceIndicator level={itinerary.emotionalRating ?? resonance} small />
              <span>
                {Math.round((itinerary.emotionalRating ?? resonance) * 10)}/10
              </span>
            </div>
          </header>

          <dl className="journey-meta mb-2 flex flex-wrap gap-3 text-xs text-white/70">
            <div className="flex items-center gap-1">
              <span className="meta-label font-medium">Days:</span>
              <span>{itinerary.days?.length ?? 0}</span>
            </div>
            {itinerary.startDate && (
              <div className="flex items-center gap-1">
                <span className="meta-label font-medium">Starts:</span>
                <span>{neurodiverseDate(new Date(itinerary.startDate))}</span>
              </div>
            )}
          </dl>

          {itinerary.description && (
            <p className="trip-description mb-3 text-sm text-white/80">
              {emotionalTruncate(itinerary.description ?? '', {
                maxLength: 110,
                preferSentenceBoundary: true,
              })}
            </p>
          )}

          <a
            href={`/Offline-Mode/trips/${itinerary.id}`}
            className="calm-link inline-flex items-center text-sm font-medium text-sky-300 hover:text-sky-200"
            aria-label={`Open ${itinerary.title} journey`}
          >
            Walk this path
          </a>
        </article>
      ))}
    </div>
  );
};

export default OfflineJourneys;
