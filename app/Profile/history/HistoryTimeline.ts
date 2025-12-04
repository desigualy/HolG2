// app/Profile/history/HistoryTimeline.ts

/**
 * Logical model and helpers for the profile journey history timeline.
 *
 * UI components (e.g. the timeline list or modal) should consume these
 * types and helpers rather than hard-coding data transformation logic.
 */

import type { TravelHistoryTrip } from '@/services/historyService';

// Matches the shape used by the visual history timeline components.
export interface HistoryEntry {
  id: string;
  date: string; // ISO 8601
  title: string;
  location?: string;
  resonanceScore?: number; // 0–100
  notes?: string;
}

export interface HistoryTimelineSection {
  year: string;
  entries: HistoryEntry[];
}

export interface HistoryTimelineSummary {
  sections: HistoryTimelineSection[];
  totalTrips: number;
  averageResonance: number | null;
}

/**
 * Normalises a raw trip into a HistoryEntry suitable for the timeline.
 */
export function toHistoryEntry(trip: TravelHistoryTrip): HistoryEntry {
  const startDate = trip.dates?.start ?? '';
  return {
    id: trip.id,
    date: startDate,
    title: trip.destination,
    location: trip.destination,
    resonanceScore:
      typeof trip.resonanceScore === 'number'
        ? Math.max(0, Math.min(100, trip.resonanceScore))
        : undefined,
    notes: (trip as TravelHistoryTrip & { memoryPreview?: string }).memoryPreview
      ?? trip.journalEntry
      ?? '',
  };
}

/**
 * Groups entries by calendar year in descending order, and sorts each
 * group by most-recent first.
 */
export function groupEntriesByYear(
  entries: HistoryEntry[],
): HistoryTimelineSection[] {
  const map = new Map<string, HistoryEntry[]>();

  for (const entry of entries) {
    if (!entry.date) continue;
    const year = new Date(entry.date).getFullYear();
    const key = Number.isFinite(year) ? String(year) : 'Unknown';

    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(entry);
  }

  const sections: HistoryTimelineSection[] = [];

  for (const [year, yearEntries] of map.entries()) {
    const sorted = [...yearEntries].sort((a, b) => {
      const da = new Date(a.date).getTime() || 0;
      const db = new Date(b.date).getTime() || 0;
      return db - da;
    });

    sections.push({ year, entries: sorted });
  }

  // Sort sections by year (latest first), Unknown at the end.
  return sections.sort((a, b) => {
    if (a.year === 'Unknown') return 1;
    if (b.year === 'Unknown') return -1;
    return Number(b.year) - Number(a.year);
  });
}

/**
 * Builds a full summary object from raw trips to feed into UI.
 */
export function buildHistoryTimelineFromTrips(
  trips: TravelHistoryTrip[],
): HistoryTimelineSummary {
  const entries = trips.map(toHistoryEntry);

  const sections = groupEntriesByYear(entries);
  const allResonance = entries
    .map((e) => e.resonanceScore)
    .filter((v): v is number => typeof v === 'number' && !Number.isNaN(v));

  const totalTrips = entries.length;
  const averageResonance =
    allResonance.length > 0
      ? Math.round(
          (allResonance.reduce((sum, v) => sum + v, 0) / allResonance.length) *
            10,
        ) / 10
      : null;

  return {
    sections,
    totalTrips,
    averageResonance,
  };
}

// Backwards-compatible callable export – replaces the old stub.
export const HistoryTimeline = buildHistoryTimelineFromTrips;

export default HistoryTimeline;
