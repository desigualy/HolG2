// lib/resonance/journeyResonance.ts

/**
 * Minimal structural itinerary shape needed for resonance logic.
 * This avoids cross-module type conflicts while remaining production-safe.
 */
export interface JourneyItinerary {
  id: string;
  emotionalRating: number;
  [key: string]: unknown;
}

/**
 * Local, non-throwing soulprint capture used across resonance flows.
 * This mirrors the newsletterService implementation.
 */
async function captureResonanceSoulprint(event: {
  action: string;
  source: string;
  metadata?: Record<string, unknown>;
}) {
  try {
    const mod = await import('@/lib/soulprint/soulprintEvents');
    const capture = (mod as any).captureSoulprintEvent;
    if (typeof capture === 'function') {
      await capture({
        action: event.action,
        source: event.source,
        metadata: event.metadata ?? {},
      });
    }
  } catch {
    // Best-effort only; never block UI / resonance on logging failures.
  }
}

/**
 * Computes an overall journey resonance based on itinerary structure.
 * 0 = flat / low-emotional
 * 1 = highly resonant / emotionally rich
 */
export function computeJourneyResonance(itinerary: JourneyItinerary): number {
  // Basic safety
  if (!itinerary || typeof itinerary !== 'object') {
    return 0.5;
  }

  const base = typeof itinerary.emotionalRating === 'number'
    ? itinerary.emotionalRating
    : 0.5;

  // Soft normalisation and clamping
  let resonance = base;

  if (Number.isFinite(resonance)) {
    // Map into [0,1], with gentle weighting to keep mid-range stable
    resonance = Math.max(0, Math.min(1, resonance));
    resonance = 0.2 + resonance * 0.8;
  } else {
    resonance = 0.5;
  }

  return resonance;
}

/**
 * Enriches a raw itinerary-like object into a JourneyItinerary.
 * This keeps downstream consumers safe even if the backend is a bit chaotic.
 */
export function toJourneyItinerary(raw: unknown): JourneyItinerary {
  if (!raw || typeof raw !== 'object') {
    return {
      id: 'unknown-itinerary',
      emotionalRating: 0.5,
    };
  }

  const record = raw as Record<string, unknown>;

  const emotionalRating =
    typeof record.emotionalRating === 'number'
      ? record.emotionalRating
      : 0.5;

  const id =
    typeof record.id === 'string'
      ? record.id
      : typeof record.itinerary_id === 'string'
        ? record.itinerary_id
        : 'unknown-itinerary';

  return {
    id,
    emotionalRating,
    ...record,
  };
}

/**
 * Main orchestration helper used by itinerary pages:
 * - normalises raw payload
 * - computes resonance
 * - logs a soulprint event
 */
export async function evaluateJourneyResonance(raw: unknown): Promise<{
  itinerary: JourneyItinerary;
  resonance: number;
}> {
  const itinerary = toJourneyItinerary(raw);
  const resonance = computeJourneyResonance(itinerary);

  await captureResonanceSoulprint({
    action: 'JOURNEY_RESONANCE_EVALUATED',
    source: 'journeyResonance',
    metadata: {
      itineraryId: itinerary.id,
      resonance,
    },
  });

  return { itinerary, resonance };
}

/**
 * Optional audio feedback for resonance (client only).
 * Safe no-op on the server / in environments without AudioContext.
 */
export function playResonanceSound(resonance: number): void {
  if (typeof window === 'undefined') return;

  try {
    const audioContext = new (window.AudioContext ||
      (window as typeof window & {
        webkitAudioContext?: typeof AudioContext;
      }).webkitAudioContext)();

    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.value = 200 + resonance * 400;
    gainNode.gain.value = 0.3 + resonance * 0.2;

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.start();
    setTimeout(() => oscillator.stop(), 300);
  } catch (err) {
    // Do not throw in audio path; some browsers / devices will not support this.
    console.warn('Audio context unavailable', err);
  }
}
