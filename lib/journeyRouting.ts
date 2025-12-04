// lib/journeyRouting.ts

import emotionalTruncate from '@/utils/emotionalTruncate';

/**
 * Minimal resonance vector shape inferred from usage.
 * You can extend this if canon defines more fields.
 */
interface ResonanceVector {
  energy: number;
  // Allow additional fields without losing type-safety
  [key: string]: unknown;
}

/**
 * Request payload for Dreamweaver LLM journey creation
 * (inferred from how it's used in this file).
 */
export interface DreamweaverRequest {
  sessionToken: string;
  soulprint: string;
  resonanceVector: ResonanceVector;
  mood: string;
  oracleTone?: string;
  parameters?: Record<string, unknown>;
  poeticIntensity?: number;
  detailLevel?: string;
}

/**
 * Request payload for DarkStream relay
 */
export interface DarkStreamRequest {
  sessionToken: string;
  soulprint: string;
  resonance: number;
  query: string;
  depth?: number;
  timeout?: number;
  signal?: AbortSignal;
}

/**
 * Journey itinerary shape is not enforced here – we just
 * reflect that the API returns an `itinerary` object.
 * You can wire this to a stricter type later if needed.
 */
export type JourneyItinerary = unknown;

/**
 * Route to Dreamweaver LLM for journey creation
 */
export const routeToDreamweaverLLM = async (
  request: DreamweaverRequest
): Promise<{ itinerary: JourneyItinerary }> => {
  try {
    const response = await fetch('/api/journey/dreamweaver', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${request.sessionToken}`,
        'X-Soulprint': request.soulprint,
        'X-Resonance': request.resonanceVector.energy.toFixed(2),
      },
      body: JSON.stringify({
        mood: request.mood,
        resonanceVector: request.resonanceVector,
        oracleTone: request.oracleTone,
        parameters: request.parameters,
        poeticIntensity: request.poeticIntensity,
        detailLevel: request.detailLevel,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    return (await response.json()) as { itinerary: JourneyItinerary };
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));

    const truncatedMsg = emotionalTruncate(
      error.message ?? 'Dreamweaver journey creation failed',
      {
        maxLength: 180,
        preferSentenceBoundary: true,
      }
    );

    if (typeof console !== 'undefined') {
      console.error('[DreamweaverLLM]', truncatedMsg, { cause: error });
    }

    throw new Error('Dreamweaver journey creation failed', { cause: error });
  }
};

/**
 * Activate DarkStream Relay for hidden travel signals
 */
export const activateDarkStreamRelay = async (
  request: DarkStreamRequest
): Promise<{ signals: unknown[] }> => {
  try {
    const response = await fetch('/api/journey/darkstream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${request.sessionToken}`,
        'X-Soulprint': request.soulprint,
        'X-Resonance': request.resonance.toString(),
      },
      body: JSON.stringify({
        query: request.query,
        depth: request.depth,
        timeout: request.timeout,
      }),
      signal: request.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status} - ${response.statusText}`);
    }

    return (await response.json()) as { signals: unknown[] };
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));

    if (error.name === 'AbortError') {
      // User cancelled – treat as clean, not an error
      return { signals: [] };
    }

    const truncatedMsg = emotionalTruncate(
      error.message ?? 'DarkStream relay failed',
      {
        maxLength: 180,
        preferSentenceBoundary: true,
      }
    );

    if (typeof console !== 'undefined') {
      console.error('[DarkStreamRelay]', truncatedMsg, { cause: error });
    }

    throw new Error('DarkStream relay failed', { cause: error });
  }
};
