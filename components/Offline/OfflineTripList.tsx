// components/Offline/OfflineTripList.tsx
'use client';

import { useEffect, useState } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { fetchCachedItineraries } from '@/lib/offline/offlineService';
import type { Itinerary } from '@/types/itinerary';
import { neurodiverseDate } from '@/utils/neurodiverseTime';
import { playResonanceSound } from '@/lib/audio/resonanceAudio';
import { sortItineraries } from '@/lib/offline/sortUtils';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import ResonanceIndicator from '@/components/Resonance/ResonanceIndicator';

interface OfflineTripListProps {
  resonance: number;
}

type SortMethod = 'recent' | 'date' | 'name' | 'resonance';

export default function OfflineTripList({ resonance }: OfflineTripListProps) {
  const [itineraries, setItineraries] = useState<Itinerary[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortMethod, setSortMethod] = useState<SortMethod>('recent');
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredItineraries, setFilteredItineraries] = useState<Itinerary[]>([]);
  const { transcript } = useVoiceProcessing();

  // Load cached itineraries on mount / sort change
  useEffect(() => {
    let isMounted = true;

    const loadItineraries = async () => {
      setIsLoading(true);
      try {
        const cachedItineraries = await fetchCachedItineraries();
        if (!isMounted) return;

        const sorted = sortItineraries(cachedItineraries, sortMethod);
        setItineraries(sorted);
        setFilteredItineraries(sorted);
      } catch (error) {
        console.error('Failed to load offline itineraries:', error);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadItineraries();

    return () => {
      isMounted = false;
    };
  }, [sortMethod]);

  // Voice commands (no extra args to anything)
  useEffect(() => {
    if (!transcript) return;

    const lower = transcript.toLowerCase();

    if (lower.includes('sort by date')) {
      setSortMethod('date');
    } else if (lower.includes('sort by name')) {
      setSortMethod('name');
    } else if (lower.includes('sort by resonance')) {
      setSortMethod('resonance');
    } else if (lower.includes('sort by recent') || lower.includes('most recent')) {
      setSortMethod('recent');
    } else if (lower.startsWith('search for ')) {
      const query = lower.replace('search for ', '').trim();
      setSearchQuery(query);
    } else if (lower.includes('clear search')) {
      setSearchQuery('');
    }
  }, [transcript]);

  // Apply filter + sort
  useEffect(() => {
    let filtered = [...itineraries];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((itinerary) => {
        const haystack = [
          itinerary.title,
          itinerary.description,
          ...(Array.isArray(itinerary.days)
            ? itinerary.days.flatMap((day: any) =>
                Array.isArray(day.activities)
                  ? day.activities.map((activity: any) => activity?.title)
                  : []
              )
            : []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        return haystack.includes(query);
      });
    }

    setFilteredItineraries(sortItineraries(filtered, sortMethod));
  }, [searchQuery, itineraries, sortMethod]);

  const handleSortChange = (method: SortMethod) => {
    setSortMethod(method);
    // resonanceAudio expects ONE argument: resonance
    playResonanceSound(resonance);
  };

  if (isLoading) {
    return (
      <div className="calm-loading">
        <p>Gathering your journey paths...</p>
      </div>
    );
  }

  if (itineraries.length === 0) {
    return (
      <div className="calm-empty">
        <h3 className="gentle-subtitle">No Journeys Cached</h3>
        <p>Your offline sanctuary is ready but empty. Save journeys while online.</p>
        <div className="calm-suggestion">
          <ResonanceIndicator level={0.6} small />
          <p>Try saving journeys from Ms Trav-Elle or CARTA while you’re connected.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="offline-trip-list">
      <header className="offline-controls">
        <div className="offline-sorting">
          <span className="label">Sort by:</span>
          <div className="sort-buttons">
            <button
              type="button"
              className={sortMethod === 'recent' ? 'active' : ''}
              onClick={() => handleSortChange('recent')}
            >
              Recent
            </button>
            <button
              type="button"
              className={sortMethod === 'date' ? 'active' : ''}
              onClick={() => handleSortChange('date')}
            >
              Start Date
            </button>
            <button
              type="button"
              className={sortMethod === 'name' ? 'active' : ''}
              onClick={() => handleSortChange('name')}
            >
              Name
            </button>
            <button
              type="button"
              className={sortMethod === 'resonance' ? 'active' : ''}
              onClick={() => handleSortChange('resonance')}
            >
              Resonance
            </button>
          </div>
        </div>

        <div className="offline-search">
          <label className="sr-only" htmlFor="offline-search-input">
            Search journeys
          </label>
          <input
            id="offline-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search journeys by name, place, or vibe…"
          />
        </div>
      </header>

      <div className="offline-trip-grid">
        {filteredItineraries.map((itinerary) => (
          <div key={itinerary.id} className="trip-card">
            <div className="trip-header">
              <h3 className="trip-title">
                {emotionalTruncate(itinerary.title ?? '', {
                  maxLength: 30,
                  preferSentenceBoundary: true,
                })}
              </h3>
              <div className="trip-resonance">
                <ResonanceIndicator
                  level={itinerary.emotionalRating ?? 0.7}
                  small
                />
                <span>{Math.round((itinerary.emotionalRating ?? 0.7) * 10)}/10</span>
              </div>
            </div>

            <div className="trip-meta">
              <div className="trip-duration">
                <span className="meta-label">Days:</span>
                <span>{Array.isArray(itinerary.days) ? itinerary.days.length : 0}</span>
              </div>
              <div className="trip-date">
                <span className="meta-label">Starts:</span>
                <span>
                  {neurodiverseDate(
                    itinerary.startDate ? new Date(itinerary.startDate) : null
                  )}
                </span>
              </div>
            </div>

            <p className="trip-description">
              {emotionalTruncate(itinerary.description ?? '', {
                maxLength: 100,
                preferSentenceBoundary: true,
              })}
            </p>

            <a
              href={`/Offline-Mode/trips/${itinerary.id}`}
              className="calm-button small"
              aria-label={`Open ${itinerary.title} journey`}
            >
              Walk This Path
            </a>
          </div>
        ))}
      </div>

      {filteredItineraries.length === 0 && (
        <div className="calm-empty-filter">
          <p>No journeys match your search. Try different words.</p>
          <button
            className="calm-link"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
          >
            Clear Search
          </button>
        </div>
      )}
    </div>
  );
}
