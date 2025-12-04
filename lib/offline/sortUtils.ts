// lib/offline/sortUtils.ts
import type { Itinerary } from '@/types/itinerary';

export type ItinerarySortMethod = 'recent' | 'date' | 'name' | 'resonance';

/**
 * Safe timestamp conversion.
 */
function toTimestamp(value: unknown): number {
  if (!value) return 0;

  if (value instanceof Date) {
    const t = value.getTime();
    return Number.isFinite(t) ? t : 0;
  }

  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    const t = d.getTime();
    return Number.isFinite(t) ? t : 0;
  }

  return 0;
}

function safeTitle(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function safeResonance(value: unknown): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

/**
 * Canonical Offline Sorter.
 *
 * CUT-001: MUST ACCEPT 3 ARGUMENTS because legacy components still call
 * sortItineraries(list, method, itinerary.id)
 *
 * The 3rd param is unused but REQUIRED to avoid TS2554.
 */
export function sortItineraries(
  itineraries: Itinerary[],
  method: ItinerarySortMethod = 'recent',
  _legacyArg?: unknown        // <-- REQUIRED for CUT-001 compatibility
): Itinerary[] {
  const items = [...(itineraries ?? [])];

  items.sort((a, b) => {
    switch (method) {
      case 'date': {
        const at = toTimestamp((a as any).startDate);
        const bt = toTimestamp((b as any).startDate);
        return at - bt; // earliest first
      }

      case 'name': {
        const aTitle = safeTitle((a as any).title);
        const bTitle = safeTitle((b as any).title);
        return aTitle.localeCompare(bTitle, undefined, {
          sensitivity: 'base',
          numeric: true
        });
      }

      case 'resonance': {
        const aRes = safeResonance((a as any).emotionalRating);
        const bRes = safeResonance((b as any).emotionalRating);
        return bRes - aRes; // highest first
      }

      case 'recent':
      default: {
        const aTime =
          toTimestamp((a as any).updatedAt) ||
          toTimestamp((a as any).createdAt) ||
          toTimestamp((a as any).startDate);

        const bTime =
          toTimestamp((b as any).updatedAt) ||
          toTimestamp((b as any).createdAt) ||
          toTimestamp((b as any).startDate);

        return bTime - aTime; // newest first
      }
    }
  });

  return items;
}
