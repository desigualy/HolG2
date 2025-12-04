// lib/services/itineraryService.ts
import { routeThroughCanonical } from '@/lib/agents/canonicalRouter';
import { normalizeItineraryData } from '@/lib/resonance/resonanceUtils';

/**
 * Local canonical Itinerary type.
 * Mirrors /types/itinerary.d.ts (but avoids TS2749 by defining it locally).
 */
export interface Itinerary {
  id: string;
  title: string;
  description?: string;
  days: Array<{
    date: string;
    activities: Array<{
      id: string;
      title: string;
      notes?: string;
      emotionalRating?: number;
    }>;
  }>;
  emotionalRating: number;
  metadata?: Record<string, unknown>;
}

/**
 * Local minimal soulprint capture function.
 * Always succeeds silently – identical pattern to newsletterService.
 */
async function captureSoulprint(payload: Record<string, unknown>): Promise<void> {
  try {
    await fetch('/api/soulprint/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (err) {
    console.warn('Soulprint capture (itinerary) failed:', err);
  }
}

/**
 * Fetch itinerary by ID, routed through canonical agent network.
 */
export async function fetchItineraryById(
  tripId: string
): Promise<Itinerary | null> {
  try {
    /**
     * canonicalRouter:
     *    routeThroughCanonical(agentPath, handler, ...args)
     */
    const result = await routeThroughCanonical(
      'MsTravElle->CartElle',
      async (ctx: any) => ctx,
      {
        type: 'FETCH_ITINERARY',
        params: { tripId }
      }
    );

    return normalizeItineraryData(result as any) as Itinerary;
  } catch (_error) {
    // Fallback to MissTriv
    const fallback = await routeThroughCanonical(
      'MissTriv',
      async (ctx: any) => ctx,
      {
        type: 'FALLBACK_FETCH',
        params: { tripId }
      }
    );

    return fallback as Itinerary;
  }
}

/**
 * Update itinerary and capture soulprint resonance.
 */
export async function updateItinerary(itinerary: Itinerary): Promise<void> {
  try {
    await routeThroughCanonical(
      'MsTravElle',
      async (ctx: any) => ctx,
      {
        type: 'UPDATE_ITINERARY',
        payload: itinerary
      }
    );

    await captureSoulprint({
      action: 'ITINERARY_UPDATED',
      tripId: itinerary.id,
      resonance: itinerary.emotionalRating
    });
  } catch (error) {
    throw new Error('ITINERARY_UPDATE_FAILED', { cause: error });
  }
}

/**
 * Ms Trav-Elle agent helpers
 */
export async function triggerMsTravElle(
  context: string,
  resonance: number,
  itinerary?: Itinerary
): Promise<void> {
  await routeThroughCanonical(
    'MsTravElle',
    async (ctx: any) => ctx,
    {
      type: 'TRIGGER_TRAVELLE',
      context,
      resonance,
      itinerary
    }
  );
}

export async function getTravElleSuggestions(
  context: string,
  resonance: number,
  itinerary?: Itinerary
): Promise<string[]> {
  try {
    const response = await routeThroughCanonical(
      'MsTravElle',
      async (ctx: any) => ctx,
      {
        type: 'JOURNEY_SUGGESTIONS',
        context,
        resonance,
        itinerary
      }
    );

    return (response as any)?.suggestions ?? [];
  } catch (_error) {
    return [];
  }
}
