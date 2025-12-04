'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { neurodiverseTime, neurodiverseDate } from '@/utils/neurodiverseTime';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';
import { playResonanceSound } from '@/lib/audio/resonanceAudio';
import { emotionalTruncate } from '@/utils/emotionalTruncate';
import ResonanceIndicator from '@/components/Emotional/ResonanceIndicator';

type ItineraryActivity = {
  id: string;
  title: string;
  time: string | number;
  duration?: string | number;
  location?: string;
  description?: string;
  emotionalNote?: string;
  emotionalRating?: number;
  imageUrl?: string;
};

type ItineraryDay = {
  id: string;
  title: string;
  date: string | Date;
  activities: ItineraryActivity[];
};

export type Itinerary = {
  id: string;
  title: string;
  description?: string;
  emotionalRating: number;
  startDate: string | Date;
  days: ItineraryDay[];
  locations?: string[];
};

export interface ItineraryViewerProps {
  itinerary: Itinerary;
  resonance: number;
}

const LocationIcon: React.FC = () => (
  <span className="mr-1 inline-block" aria-hidden="true">
    📍
  </span>
);

const normaliseActivityTime = (time: string | number): number => {
  if (typeof time === 'number') {
    return time;
  }

  const trimmed = time.trim();

  const hmMatch = trimmed.match(/^(\d{1,2}):(\d{2})$/);
  if (hmMatch) {
    const hours = parseInt(hmMatch[1], 10);
    const minutes = parseInt(hmMatch[2], 10);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    return d.getTime();
  }

  const parsed = Date.parse(trimmed);
  if (!Number.isNaN(parsed)) {
    return parsed;
  }

  return Date.now();
};

export default function ItineraryViewer({
  itinerary,
  resonance,
}: ItineraryViewerProps) {
  const router = useRouter();
  const [activeDay, setActiveDay] = useState(0);
  const [expandedActivity, setExpandedActivity] = useState<string | null>(null);
  const { transcript } = useVoiceProcessing();

  useEffect(() => {
    if (!transcript) return;

    const lowerTranscript = transcript.toLowerCase();

    if (
      lowerTranscript.includes('day one') ||
      lowerTranscript.includes('first day')
    ) {
      setActiveDay(0);
      playResonanceSound(resonance);
    }
    if (
      lowerTranscript.includes('day two') ||
      lowerTranscript.includes('second day')
    ) {
      setActiveDay(1);
      playResonanceSound(resonance);
    }

    if (lowerTranscript.includes('expand activity')) {
      const activityMatch = transcript.match(/activity (\d+)/i);
      if (activityMatch && activityMatch[1]) {
        const activityIndex = parseInt(activityMatch[1], 10) - 1;
        const activityId =
          itinerary.days[activeDay]?.activities[activityIndex]?.id;
        if (activityId) {
          setExpandedActivity(activityId);
          triggerCalmNotification('Showing activity details');
        }
      }
    }

    if (lowerTranscript.includes('close activity')) {
      setExpandedActivity(null);
    }

    if (lowerTranscript.includes('edit journey')) {
      router.push(`/Itinerary/edit/${itinerary.id}`);
    }
  }, [transcript, activeDay, itinerary, resonance, router]);

  const currentDay = itinerary.days[activeDay];

  if (!currentDay) {
    return (
      <div className="journey-viewer">
        <p className="text-xs text-zinc-400">
          No days defined for this itinerary.
        </p>
      </div>
    );
  }

  const currentDayTimestamp =
    typeof currentDay.date === 'string'
      ? new Date(currentDay.date).getTime()
      : (currentDay.date as Date).getTime();

  return (
    <div className="journey-viewer">
      <div className="days-navigation">
        {itinerary.days.map((day, index) => (
          <button
            key={day.id}
            className={`day-tab ${index === activeDay ? 'active' : ''}`}
            onClick={() => {
              setActiveDay(index);
              setExpandedActivity(null);
            }}
            aria-label={`View day ${index + 1}: ${day.title}`}
          >
            <span className="day-number">Day {index + 1}</span>
            <span className="day-title">
              {emotionalTruncate(day.title ?? '', {
                maxLength: 15,
                preferSentenceBoundary: true,
              })}
            </span>
          </button>
        ))}
      </div>

      <div className="day-view">
        <h3 className="day-header">{currentDay.title}</h3>
        <p className="day-date">{neurodiverseDate(currentDayTimestamp)}</p>

        <div className="activities-container">
          {currentDay.activities.map((activity, index) => (
            <div
              key={activity.id}
              className={`activity-card ${
                expandedActivity === activity.id ? 'expanded' : ''
              }`}
              onClick={() =>
                setExpandedActivity(
                  expandedActivity === activity.id ? null : activity.id,
                )
              }
              aria-label={`Activity ${index + 1}: ${activity.title}`}
            >
              <div className="activity-header">
                <div className="activity-time">
                  {neurodiverseTime(resonance, 1)}
                  {activity.duration && ` • ${activity.duration} min`}
                </div>
                <h4 className="activity-title">{activity.title}</h4>
                {activity.location && (
                  <div className="activity-location">
                    <LocationIcon />
                    {activity.location}
                  </div>
                )}
              </div>

              {(expandedActivity === activity.id || !activity.description) && (
                <div className="activity-details">
                  {activity.description && (
                    <p className="activity-description">
                      {activity.description}
                    </p>
                  )}

                  {activity.emotionalNote && (
                    <div className="emotional-note">
                      <ResonanceIndicator size="small" />
                      <p>{activity.emotionalNote}</p>
                    </div>
                  )}

                  {activity.imageUrl && (
                    <div className="activity-image">
                      <Image
                        src={activity.imageUrl}
                        alt={activity.title}
                        fill
                        className="calm-image"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
