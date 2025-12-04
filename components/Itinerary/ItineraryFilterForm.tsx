'use client';

import React, { useState, useEffect } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { useRouter } from 'next/navigation';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';
import { neurodiverseDate } from '@/utils/neurodiverseTime';

interface ItineraryFilters {
  destination: string;
  startDate: string;
  endDate: string;
  duration: string;
  pace: string;
  resonanceLevel: string;
  travelStyle: string[];
  activityTypes: string[];
  budget: string;
}

// Localised soulprint capture for itinerary filters – avoids relying on a
// missing export while still giving you a real, append-only event log.
function captureFiltersSoulprint(payload: {
  action: string;
  resonance: number;
  filters: ItineraryFilters;
}) {
  try {
    if (typeof window === 'undefined') return;

    const STORAGE_KEY = 'holidaygo-itinerary-filters-log-v1';
    const existingRaw = window.localStorage.getItem(STORAGE_KEY);
    const existing: Array<Record<string, unknown>> = existingRaw
      ? JSON.parse(existingRaw)
      : [];

    const entry: Record<string, unknown> = {
      ...payload,
      timestamp: Date.now(),
    };

    existing.push(entry);

    // Keep this bounded so it never explodes.
    const trimmed = existing.slice(-100);

    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
  } catch {
    // This should never break the UI – fail silent.
    return;
  }
}

export default function ItineraryFilterForm({ resonance }: { resonance: number }) {
  const router = useRouter();
  const { transcript } = useVoiceProcessing();
  const [filters, setFilters] = useState<ItineraryFilters>({
    destination: '',
    startDate: '',
    endDate: '',
    duration: '',
    pace: '',
    resonanceLevel: Math.floor(resonance * 10).toString(),
    travelStyle: [],
    activityTypes: [],
    budget: '',
  });

  // Handle voice commands
  useEffect(() => {
    if (!transcript) return;

    const lowerTranscript = transcript.toLowerCase();

    // Destination commands
    if (lowerTranscript.includes('europe')) {
      setFilters((prev) => ({ ...prev, destination: 'Europe' }));
      triggerCalmNotification('Filtering European journeys', resonance);
    }
    if (lowerTranscript.includes('asia')) {
      setFilters((prev) => ({ ...prev, destination: 'Asia' }));
      triggerCalmNotification('Filtering Asian journeys', resonance);
    }
    // Add more destination commands as needed

    // Pace commands
    if (lowerTranscript.includes('slow pace') || lowerTranscript.includes('peaceful')) {
      setFilters((prev) => ({ ...prev, pace: 'slow' }));
      triggerCalmNotification('Setting peaceful pace', resonance);
    }
    if (lowerTranscript.includes('medium pace')) {
      setFilters((prev) => ({ ...prev, pace: 'medium' }));
    }
    if (lowerTranscript.includes('active pace')) {
      setFilters((prev) => ({ ...prev, pace: 'active' }));
    }

    // Travel style commands
    if (lowerTranscript.includes('cultural')) {
      setFilters((prev) => ({
        ...prev,
        travelStyle: [...new Set([...prev.travelStyle, 'cultural'])],
      }));
    }
    if (lowerTranscript.includes('nature')) {
      setFilters((prev) => ({
        ...prev,
        travelStyle: [...new Set([...prev.travelStyle, 'nature'])],
      }));
    }

    // Apply filters command
    if (lowerTranscript.includes('apply filters') || lowerTranscript.includes('find journeys')) {
      handleSubmit();
    }
  }, [transcript, resonance]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked, value } = e.target;

    if (name === 'travelStyle' || name === 'activityTypes') {
      setFilters((prev) => {
        const currentValues = [...(prev as any)[name]] as string[];
        const newValues = checked
          ? [...currentValues, value]
          : currentValues.filter((v) => v !== value);

        return { ...prev, [name]: newValues } as ItineraryFilters;
      });
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();

    // Capture filter application as a soulprint-aligned event
    captureFiltersSoulprint({
      action: 'ITINERARY_FILTERS_APPLIED',
      resonance,
      filters,
    });

    // Convert to query params
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (Array.isArray(value)) {
        value.forEach((v) => params.append(key, v));
      } else if (value) {
        params.append(key, value);
      }
    });

    // Redirect to results page
    router.push(`/Itinerary/results?${params.toString()}`);
  };

  // Default dates - next month
  const defaultStartDate = neurodiverseDate(
    new Date(new Date().setMonth(new Date().getMonth() + 1)),
  );
  const defaultEndDate = neurodiverseDate(
    new Date(new Date().setMonth(new Date().getMonth() + 2)),
  );

  return (
    <form onSubmit={handleSubmit} className="itinerary-filter-form">
      <div className="form-group">
        <label className="calm-label">Journey Resonance</label>
        <div className="resonance-slider-container">
          <input
            type="range"
            name="resonanceLevel"
            min={0}
            max={10}
            value={filters.resonanceLevel}
            onChange={handleChange}
            className="calm-slider"
            aria-label="Journey resonance level"
          />
          <div className="slider-labels">
            <span>Calm</span>
            <span>Balanced</span>
            <span>Vibrant</span>
          </div>
          <div className="resonance-value">Current: {filters.resonanceLevel}/10</div>
        </div>
      </div>

      <div className="form-group">
        <label className="calm-label">Journey Destination</label>
        <input
          type="text"
          name="destination"
          value={filters.destination}
          onChange={handleChange}
          className="calm-input"
          placeholder="Where does your soul call?"
          aria-label="Destination"
        />
      </div>

      <div className="date-group">
        <div className="form-group">
          <label className="calm-label">Journey Window Start</label>
          <input
            type="date"
            name="startDate"
            value={filters.startDate || defaultStartDate}
            onChange={handleChange}
            className="calm-input"
            aria-label="Start date"
          />
        </div>

        <div className="form-group">
          <label className="calm-label">Journey Window End</label>
          <input
            type="date"
            name="endDate"
            value={filters.endDate || defaultEndDate}
            onChange={handleChange}
            className="calm-input"
            aria-label="End date"
          />
        </div>
      </div>

      <div className="form-group">
        <label className="calm-label">Journey Length</label>
        <select
          name="duration"
          value={filters.duration}
          onChange={handleChange}
          className="calm-select"
          aria-label="Journey duration"
        >
          <option value="">Any Length</option>
          <option value="weekend">Weekend Sanctuary (2-3 days)</option>
          <option value="week">Soulful Week (7-10 days)</option>
          <option value="fortnight">Deep Journey (14-21 days)</option>
          <option value="month">Sacred Month (28+ days)</option>
        </select>
      </div>

      <div className="form-group">
        <label className="calm-label">Journey Pace</label>
        <div className="pace-options">
          {['slow', 'medium', 'active'].map((pace) => (
            <label key={pace} className="pace-option">
              <input
                type="radio"
                name="pace"
                value={pace}
                checked={filters.pace === pace}
                onChange={handleChange}
                className="calm-radio"
                aria-label={`${pace} pace`}
              />
              <span className="pace-label">
                {pace === 'slow'
                  ? 'Peaceful Flow'
                  : pace === 'medium'
                  ? 'Balanced Rhythm'
                  : 'Active Pulse'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="calm-label">Travel Style Resonance</label>
        <div className="checkbox-group">
          {['cultural', 'nature', 'culinary', 'spiritual', 'relaxation'].map((style) => (
            <label key={style} className="checkbox-option">
              <input
                type="checkbox"
                name="travelStyle"
                value={style}
                checked={filters.travelStyle.includes(style)}
                onChange={handleCheckboxChange}
                className="calm-checkbox"
                aria-label={style}
              />
              <span className="checkbox-label">
                {style === 'cultural'
                  ? 'Cultural Connection'
                  : style === 'nature'
                  ? 'Nature Communion'
                  : style === 'culinary'
                  ? 'Taste Journey'
                  : style === 'spiritual'
                  ? 'Soul Seeking'
                  : 'Restful Sanctuary'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="calm-label">Sacred Moments</label>
        <div className="checkbox-group">
          {['meditation', 'hiking', 'art', 'music', 'wildlife', 'history'].map((activity) => (
            <label key={activity} className="checkbox-option">
              <input
                type="checkbox"
                name="activityTypes"
                value={activity}
                checked={filters.activityTypes.includes(activity)}
                onChange={handleCheckboxChange}
                className="calm-checkbox"
                aria-label={activity}
              />
              <span className="checkbox-label">
                {activity === 'meditation'
                  ? 'Mindful Moments'
                  : activity === 'hiking'
                  ? 'Mountain Paths'
                  : activity === 'art'
                  ? 'Artistic Soul'
                  : activity === 'music'
                  ? 'Sound Journeys'
                  : activity === 'wildlife'
                  ? 'Wild Encounters'
                  : 'Ancient Wisdom'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="form-group">
        <label className="calm-label">Journey Investment</label>
        <select
          name="budget"
          value={filters.budget}
          onChange={handleChange}
          className="calm-select"
          aria-label="Budget range"
        >
          <option value="">Any Sanctuary</option>
          <option value="economy">Humble Abode ($)</option>
          <option value="comfort">Comfort Haven ($$)</option>
          <option value="luxury">Sacred Splendor ($$$)</option>
        </select>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="calm-button primary"
          aria-label="Find journey paths"
        >
          Find My Journey Path
        </button>

        <button
          type="button"
          className="calm-button secondary"
          onClick={() =>
            setFilters({
              destination: '',
              startDate: '',
              endDate: '',
              duration: '',
              pace: '',
              resonanceLevel: Math.floor(resonance * 10).toString(),
              travelStyle: [],
              activityTypes: [],
              budget: '',
            })
          }
          aria-label="Clear all filters"
        >
          Clear Resonance
        </button>
      </div>
    </form>
  );
}
