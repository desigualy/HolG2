// lib/offline/offlineService.ts
import type { Itinerary } from '@/types/itinerary';

const OFFLINE_ITINERARIES_KEY = 'holidaygo2_offline_itineraries_v1';

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/**
 * Read cached itineraries from browser storage.
 * On the server/edge renderer this safely resolves to an empty list.
 */
export async function fetchCachedItineraries(): Promise<Itinerary[]> {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(OFFLINE_ITINERARIES_KEY);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed)) {
      console.warn('[offlineService] Cached itineraries payload is not an array – clearing.');
      window.localStorage.removeItem(OFFLINE_ITINERARIES_KEY);
      return [];
    }

    // Basic sanity filter so we don’t blow up on nonsense objects
    const cleaned = parsed.filter((item) => item && typeof item === 'object');

    return cleaned as Itinerary[];
  } catch (error) {
    console.error('[offlineService] Failed to read cached itineraries', error);
    return [];
  }
}

/**
 * Overwrite the cache with the latest set of itineraries.
 */
export async function saveCachedItineraries(itineraries: Itinerary[]): Promise<void> {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.setItem(
      OFFLINE_ITINERARIES_KEY,
      JSON.stringify(itineraries ?? []),
    );
  } catch (error) {
    console.error('[offlineService] Failed to save cached itineraries', error);
  }
}

/**
 * Clear all cached itineraries.
 */
export async function clearCachedItineraries(): Promise<void> {
  if (!isBrowser()) {
    return;
  }

  try {
    window.localStorage.removeItem(OFFLINE_ITINERARIES_KEY);
  } catch (error) {
    console.error('[offlineService] Failed to clear cached itineraries', error);
  }
}
