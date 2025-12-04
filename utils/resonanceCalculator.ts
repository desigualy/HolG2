// utils/resonanceCalculator.ts
//
// Lightweight itinerary resonance helper for HolidayGo2.
// This is intentionally "good enough" numerically but
// stable and side-effect free. Heavier resonance logic
// lives under lib/resonance/*.

// Local structural types to avoid tight coupling to '@/types/holiday'

export type MoodProfile = {
  energy: number;       // 0–100
  positivity: number;   // 0–100
  sociability: number;  // 0–100
  // Allow extra mood dimensions without breaking consumers
  [key: string]: any;
};

export type ResonanceScore = {
  overall: number; // 0–100
  components: {
    seasonal: number;
    cultural: number;
    mood: number;
    accessibility: number;
  };
  lastCalculated: Date;
};

export type Itinerary = {
  destinations?: Array<{
    resonanceAdjustments?: Array<{
      adjustment?: number;
      [key: string]: any;
    }>;
    [key: string]: any;
  }>;
  moodProfile?: MoodProfile;
  seasonalScore?: number;
  culturalDepth?: number;
  accessibilityScore?: number;
  // Keep structural typing flexible for different itinerary shapes
  [key: string]: any;
};

// Internal clamp helper
const clamp = (value: number, min = 0, max = 100): number =>
  Math.min(max, Math.max(min, value));

/**
 * Try to extract a numeric field from an unknown itinerary shape.
 * Falls back to a neutral 50 if not present.
 */
const readNumericField = (itinerary: Itinerary, field: string, fallback = 50): number => {
  const anyIt = itinerary as any;
  const raw = anyIt?.[field];

  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return clamp(raw);
  }

  return fallback;
};

const calculateMoodAlignment = (
  itineraryMood: MoodProfile,
  userMood: MoodProfile
): number => {
  const energyDiff = Math.abs(itineraryMood.energy - userMood.energy);
  const positivityDiff = Math.abs(itineraryMood.positivity - userMood.positivity);
  const sociabilityDiff = Math.abs(itineraryMood.sociability - userMood.sociability);

  const avgDiff = (energyDiff + positivityDiff + sociabilityDiff) / 3;

  // Map difference (0–100) to alignment (100–0)
  return clamp(100 - avgDiff);
};

/**
 * Main resonance calculator.
 * - Destination resonance: how well the legs match historic resonance adjustments
 * - Mood alignment: how well itinerary mood matches user mood
 * - Seasonal / cultural / accessibility: derived from optional numeric hints
 */
export const calculateItineraryResonance = (
  itinerary: Itinerary,
  userMood: MoodProfile
): ResonanceScore => {
  // Destination-based resonance from per-destination adjustments
  const destinations = (itinerary as any).destinations ?? [];
  const destinationResonance =
    destinations.length > 0
      ? destinations.reduce((sum: number, dest: any) => {
          const adjustments = Array.isArray(dest?.resonanceAdjustments)
            ? dest.resonanceAdjustments
            : [];
          const totalAdj = adjustments.reduce(
            (adjSum: number, adj: any) =>
              adjSum +
              (typeof adj?.adjustment === 'number' && Number.isFinite(adj.adjustment)
                ? adj.adjustment
                : 0),
            0
          );
          return sum + totalAdj;
        }, 0) / destinations.length
      : 50;

  const moodAlignment = calculateMoodAlignment(
    (itinerary as any).moodProfile ?? userMood,
    userMood
  );

  // Additional components – try to read if present, otherwise neutral mid-scale.
  const seasonal = readNumericField(itinerary, 'seasonalScore', 50);
  const cultural = readNumericField(itinerary, 'culturalDepth', 50);
  const accessibility = readNumericField(itinerary, 'accessibilityScore', 50);

  // Normalise components into 0–100 space
  const base = clamp(destinationResonance);
  const mood = clamp(moodAlignment);

  // Overall weighting – travel experience is mostly mood + destination,
  // with seasonal/cultural/accessibility as secondary.
  const overallRaw =
    base * 0.4 +
    mood * 0.3 +
    seasonal * 0.1 +
    cultural * 0.1 +
    accessibility * 0.1;

  const overall = clamp(overallRaw);

  const score: ResonanceScore = {
    overall,
    components: {
      seasonal,
      cultural,
      mood,
      accessibility,
    },
    lastCalculated: new Date(),
  };

  return score;
};

export default calculateItineraryResonance;
