// types/itinerary.ts
// Canonical Itinerary types for offline and UI layers.

import type { Itinerary as ServiceItinerary } from '@/lib/services/itineraryService';

/**
 * Canonical Itinerary type used across offline caching, sorting, and
 * journey presentation components.
 *
 * This extends the core service-level Itinerary shape with additional
 * optional metadata fields that are specific to offline storage and
 * client-side sorting.
 */
export interface Itinerary extends ServiceItinerary {
  /**
   * Journey start date.
   * Stored as an ISO-8601 string in most cases, but some callers may
   * hydrate this as a Date instance.
   */
  startDate?: string | Date;

  /**
   * Timestamp of the last time this itinerary was saved or synced.
   * May be stored as an ISO string, a numeric epoch, or a Date object
   * depending on the caller.
   */
  lastSaved?: string | number | Date;
}

// Re-export for consumers that want a named type import.
export type { Itinerary as DefaultItinerary };
