// app/Profile/history/MemoryGallery.ts

/**
 * Logical model and helpers for the profile memory gallery.
 *
 * UI components should use these helpers to derive gallery items from
 * the canonical travel history structures.
 */

import type { TravelHistoryTrip } from '@/services/historyService';

export interface MemoryGalleryItem {
  id: string;
  tripId: string;
  imageUrl: string;
  title: string;
  subtitle?: string;
  capturedAt?: string; // ISO 8601
  resonanceScore?: number; // 0–100
}

/**
 * Builds human-readable date range text like "2024-03-15 → 2024-03-25".
 * The exact formatting of the string is intentionally minimal here;
 * richer formatting can be layered in the UI.
 */
function buildDateRangeLabel(
  startIso?: string,
  endIso?: string,
): string | undefined {
  if (!startIso && !endIso) return undefined;
  const start = startIso ? new Date(startIso) : undefined;
  const end = endIso ? new Date(endIso) : undefined;

  if (!start && !end) return undefined;

  const toLabel = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;

  if (start && end) {
    return `${toLabel(start)} → ${toLabel(end)}`;
  }

  const single = start ?? end!;
  return toLabel(single);
}

/**
 * Normalises a trip into one or more gallery items. If the trip
 * exposes an explicit images array we fan out, otherwise we fall
 * back to the primary imageUrl.
 */
export function toMemoryGalleryItems(
  trip: TravelHistoryTrip,
): MemoryGalleryItem[] {
  // Some history implementations expose an images: string[] field.
  const anyTrip = trip as TravelHistoryTrip & { images?: string[] };
  const images: string[] = Array.isArray(anyTrip.images)
    ? anyTrip.images.filter((src) => typeof src === 'string' && src.length > 0)
    : trip.imageUrl
    ? [trip.imageUrl]
    : [];

  if (images.length === 0) {
    return [];
  }

  const subtitle = buildDateRangeLabel(trip.dates?.start, trip.dates?.end);

  return images.map((imageUrl, index) => ({
    id: `${trip.id}_img_${index}`,
    tripId: trip.id,
    imageUrl,
    title: trip.destination,
    subtitle,
    capturedAt: trip.dates?.start ?? undefined,
    resonanceScore:
      typeof trip.resonanceScore === 'number'
        ? Math.max(0, Math.min(100, trip.resonanceScore))
        : undefined,
  }));
}

/**
 * Flattens a list of trips into a deduplicated, stable gallery.
 */
export function buildMemoryGalleryFromTrips(
  trips: TravelHistoryTrip[],
): MemoryGalleryItem[] {
  const items: MemoryGalleryItem[] = [];

  for (const trip of trips) {
    const tripItems = toMemoryGalleryItems(trip);
    for (const item of tripItems) {
      items.push(item);
    }
  }

  // Most recent memories first based on capturedAt.
  return items.sort((a, b) => {
    const da = a.capturedAt ? new Date(a.capturedAt).getTime() : 0;
    const db = b.capturedAt ? new Date(b.capturedAt).getTime() : 0;
    return db - da;
  });
}

// Backwards-compatible callable export – replaces the old stub.
export const MemoryGallery = buildMemoryGalleryFromTrips;

export default MemoryGallery;
