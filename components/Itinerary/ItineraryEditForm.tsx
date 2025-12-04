'use client';

import React, { useState, useEffect } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import { neurodiverseDate } from '@/utils/neurodiverseTime';
import { updateItinerary } from '@/lib/services/itineraryService';
import type { Itinerary as CanonicalItinerary } from '@/lib/services/itineraryService';
import { useRouter } from 'next/navigation';
import { triggerCalmNotification } from '@/lib/utils/voiceHelpers';

interface ItineraryActivity {
  id: string;
  title: string;
  description: string;
  location: string;
  time: string;
  duration: number;
  emotionalNote: string;
}

interface ItineraryDay {
  id: string;
  title: string;
  activities: ItineraryActivity[];
}

export interface Itinerary {
  id: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string;
  days: ItineraryDay[];
  // Local form may not always carry this yet, but canonical service requires it.
  emotionalRating?: number;
}

export default function ItineraryEditForm({
  itinerary,
  resonance
}: {
  itinerary: Itinerary;
  resonance: number;
}) {
  const router = useRouter();
  const [formData, setFormData] = useState<Itinerary>(itinerary);
  const [isSaving, setIsSaving] = useState(false);
  const { transcript } = useVoiceProcessing();

  // Handle voice commands
  useEffect(() => {
    if (!transcript) return;

    const lowerTranscript = transcript.toLowerCase();

    // Example voice command handling
    if (lowerTranscript.includes('add activity')) {
      const newActivity: ItineraryActivity = {
        id: Date.now().toString(),
        title: 'New Moment',
        description: '',
        location: '',
        time: '10:00',
        duration: 60,
        emotionalNote: ''
      };

      setFormData(prev => ({
        ...prev,
        days: prev.days.map((day, index) =>
          index === 0
            ? { ...day, activities: [...day.activities, newActivity] }
            : day
        )
      }));

      triggerCalmNotification('Added new moment to your journey', resonance);
    }

    // More voice commands can be added here
  }, [transcript, resonance]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleDayChange = (dayIndex: number, field: string, value: string) => {
    setFormData(prev => {
      const newDays = [...prev.days];
      newDays[dayIndex] = { ...newDays[dayIndex], [field]: value };
      return { ...prev, days: newDays };
    });
  };

  const handleActivityChange = (
    dayIndex: number,
    activityIndex: number,
    field: string,
    value: string
  ) => {
    setFormData(prev => {
      const newDays = [...prev.days];
      const newActivities = [...newDays[dayIndex].activities];
      newActivities[activityIndex] = {
        ...newActivities[activityIndex],
        [field]: field === 'duration' ? Number(value) : value
      };
      newDays[dayIndex] = { ...newDays[dayIndex], activities: newActivities };
      return { ...prev, days: newDays };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Map the local edit-form structure into the canonical Itinerary
      // shape expected by itineraryService.
      const baseStart = new Date(formData.startDate);
      const hasValidStart = !Number.isNaN(baseStart.getTime());

      const canonicalItinerary: CanonicalItinerary = {
        id: formData.id,
        title: formData.title,
        description: formData.description,
        days: formData.days.map((day, dayIndex) => {
          let dateStr: string;

          if (hasValidStart) {
            const d = new Date(baseStart);
            d.setDate(baseStart.getDate() + dayIndex);
            dateStr = neurodiverseDate(d);
          } else {
            // Fallback – keep a stable but clearly neutral date string
            dateStr = neurodiverseDate(new Date());
          }

          return {
            date: dateStr,
            activities: day.activities.map(activity => ({
              id: activity.id,
              title: activity.title || 'Moment',
              // Notes in the canonical layer carry the emotional description.
              notes: activity.emotionalNote || activity.description,
              // For now, we align each activity’s emotional rating with the
              // current resonance level.
              emotionalRating: resonance
            }))
          };
        }),
        emotionalRating:
          typeof formData.emotionalRating === 'number'
            ? formData.emotionalRating
            : resonance,
        metadata: {
          startDate: formData.startDate,
          endDate: formData.endDate
        }
      };

      await updateItinerary(canonicalItinerary);
      triggerCalmNotification('Journey path preserved', resonance);
      router.push(`/Itinerary/view/${itinerary.id}`);
    } catch (error) {
      console.error(error);
      triggerCalmNotification('Journey path could not be saved', resonance);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="itinerary-edit-form">
      <div className="form-group">
        <label className="calm-label">Journey Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className="calm-input"
          placeholder="Name your journey path"
          aria-label="Journey title"
          required
        />
      </div>

      <div className="form-group">
        <label className="calm-label">Journey Story</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="calm-textarea"
          placeholder="What resonance does this journey hold?"
          aria-label="Journey description"
          rows={3}
        />
      </div>

      <div className="date-range">
        <div className="form-group">
          <label className="calm-label">Start of Journey</label>
          <input
            type="date"
            value={neurodiverseDate(new Date(formData.startDate))}
            onChange={handleChange}
            name="startDate"
            className="calm-input"
            aria-label="Start date"
          />
        </div>

        <div className="form-group">
          <label className="calm-label">Journey Completion</label>
          <input
            type="date"
            value={neurodiverseDate(new Date(formData.endDate))}
            onChange={handleChange}
            name="endDate"
            className="calm-input"
            aria-label="End date"
          />
        </div>
      </div>

      <div className="days-container">
        {formData.days.map((day, dayIndex) => (
          <div key={day.id} className="day-card">
            <h3 className="day-title">
              Day {dayIndex + 1}: {day.title}
            </h3>

            <div className="form-group">
              <label className="calm-label">Day Resonance</label>
              <input
                type="text"
                value={day.title}
                onChange={(e) => handleDayChange(dayIndex, 'title', e.target.value)}
                className="calm-input"
                placeholder="Day's emotional theme"
                aria-label={`Day ${dayIndex + 1} title`}
              />
            </div>

            <div className="activities-container">
              {day.activities.map((activity, activityIndex) => (
                <div key={activity.id} className="activity-card">
                  <div className="activity-header">
                    <h4 className="activity-title">
                      {activity.title || 'Sacred Moment'}
                    </h4>
                    <button
                      type="button"
                      className="remove-button"
                      aria-label={`Remove activity ${activityIndex + 1}`}
                      onClick={() => {
                        const newDays = [...formData.days];
                        newDays[dayIndex].activities = newDays[dayIndex].activities.filter(
                          (_, idx) => idx !== activityIndex
                        );
                        setFormData({ ...formData, days: newDays });
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div className="form-group">
                    <label className="calm-label">Moment Title</label>
                    <input
                      type="text"
                      value={activity.title}
                      onChange={(e) =>
                        handleActivityChange(
                          dayIndex,
                          activityIndex,
                          'title',
                          e.target.value
                        )
                      }
                      className="calm-input"
                      placeholder="Name this moment"
                      aria-label="Activity title"
                    />
                  </div>

                  <div className="form-group">
                    <label className="calm-label">Emotional Note</label>
                    <textarea
                      value={activity.emotionalNote}
                      onChange={(e) =>
                        handleActivityChange(
                          dayIndex,
                          activityIndex,
                          'emotionalNote',
                          e.target.value
                        )
                      }
                      className="calm-textarea"
                      placeholder="What feelings does this moment hold?"
                      aria-label="Emotional note"
                      rows={2}
                    />
                  </div>

                  <div className="activity-meta">
                    <div className="form-group small">
                      <label className="calm-label">When</label>
                      <input
                        type="time"
                        value={activity.time}
                        onChange={(e) =>
                          handleActivityChange(
                            dayIndex,
                            activityIndex,
                            'time',
                            e.target.value
                          )
                        }
                        className="calm-input"
                        aria-label="Activity time"
                      />
                    </div>

                    <div className="form-group small">
                      <label className="calm-label">Duration (min)</label>
                      <input
                        type="number"
                        value={activity.duration}
                        onChange={(e) =>
                          handleActivityChange(
                            dayIndex,
                            activityIndex,
                            'duration',
                            e.target.value
                          )
                        }
                        className="calm-input"
                        min={5}
                        max={240}
                        aria-label="Activity duration"
                      />
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                className="add-activity-button"
                onClick={() => {
                  const newDays = [...formData.days];
                  newDays[dayIndex].activities.push({
                    id: Date.now().toString(),
                    title: '',
                    description: '',
                    location: '',
                    time: '10:00',
                    duration: 60,
                    emotionalNote: ''
                  });
                  setFormData({ ...formData, days: newDays });
                }}
                aria-label="Add new activity"
              >
                + Add Sacred Moment
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="calm-button save-button"
          disabled={isSaving}
          aria-label="Save journey"
        >
          {isSaving ? 'Preserving Journey...' : 'Save Journey Path'}
        </button>

        <button
          type="button"
          className="calm-button secondary"
          onClick={() => router.push(`/Itinerary/view/${itinerary.id}`)}
          aria-label="Cancel editing"
        >
          Return to Journey
        </button>
      </div>
    </form>
  );
}
