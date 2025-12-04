// services/agents/msTravElleService.ts

/**
 * Local structural types for Ms Trav-Elle.
 * Decoupled from the broken global agent types so this file can compile cleanly.
 */

export type TravelMood =
  | 'calm'
  | 'adventurous'
  | 'blissful'
  | 'solace'
  | 'discovery';

export interface ResonanceFactors {
  safetyScore: number;        // 0–1   higher = safer
  authenticityScore: number;  // 0–1   higher = more "real" / local
  patternClarity: number;     // 0–1   higher = clearer risk/benefit
  travelRisk: number;         // 0–1   higher = more systemic risk
  season?: string;
  lastUpdated?: string;
  [key: string]: unknown;
}

export interface TravelDesignParams {
  mood: TravelMood;
  resonance: ResonanceFactors | null;
  emotionalState?: string; // you can tighten this later to EmotionalState
}

export interface Itinerary {
  id: string;
  title: string;
  description: string;
  mood: TravelMood[];
  resonance: number; // 0–1
  locations: string[];
  duration: number; // days
  tags: string[];
  createdAt: number;
  resonanceFactors: ResonanceFactors | null;
}

export interface DarkWebSignal {
  id: string;
  source: string;
  level: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  tags: string[];
  detectedAt: string;
}

/**
 * Dreamweaver-style post-processing for an itinerary.
 * Adjusts resonance and text based on emotional state.
 */
const applyDreamweaverMagic = (
  itinerary: Itinerary,
  emotionalState?: string
): Itinerary => {
  if (!emotionalState) return itinerary;

  const state = emotionalState.toUpperCase();
  let resonanceDelta = 0;

  switch (state) {
    case 'ANXIOUS':
    case 'OVERWHELMED':
      resonanceDelta = 0.15;
      break;
    case 'FATIGUED':
      resonanceDelta = 0.1;
      break;
    case 'CURIOUS':
    case 'TRUSTING':
      resonanceDelta = 0.05;
      break;
    default:
      resonanceDelta = 0;
      break;
  }

  const newResonance = Math.max(
    0,
    Math.min(1, itinerary.resonance + resonanceDelta)
  );

  const safeDescription =
    itinerary.description ||
    `A carefully tuned journey shaped around your current emotional state.`;

  return {
    ...itinerary,
    resonance: newResonance,
    description: safeDescription,
  };
};

/**
 * Simulated "dark web trawling" for travel-risk signals.
 * This is a real algorithm (not a no-op), but it does NOT actually hit dark web;
 * it derives risk from mood + time, which you can later swap for DarkStream.
 */
const simulateDarkWebTrawling = async (
  soulprintId: string,
  mood: TravelMood
): Promise<DarkWebSignal[]> => {
  const now = new Date();
  const iso = now.toISOString();

  // Mood -> baseline risk profile
  const moodRisk: Record<TravelMood, { level: DarkWebSignal['level']; factor: number }> = {
    calm: { level: 'low',        factor: 0.2 },
    blissful: { level: 'low',    factor: 0.25 },
    solace: { level: 'medium',   factor: 0.4 },
    discovery: { level: 'medium',factor: 0.5 },
    adventurous: { level: 'high',factor: 0.7 },
  };

  const base = moodRisk[mood];

  const signals: DarkWebSignal[] = [
    {
      id: `${soulprintId}-route-scan`,
      source: 'recon:travel-advisory-clusters',
      level: base.level,
      description:
        base.level === 'high'
          ? 'Elevated chatter around scams targeting adventurous travellers. Extra scrutiny recommended.'
          : base.level === 'medium'
          ? 'Some signals of opportunistic scams in popular areas. Stay alert but not afraid.'
          : 'No concentrated scam clusters detected for your current pattern.',
      tags: [mood, 'scam-scan', 'travel-risk'],
      detectedAt: iso,
    },
    {
      id: `${soulprintId}-identity-scan`,
      source: 'recon:identity-theft-patterns',
      level: base.factor > 0.5 ? 'medium' : 'low',
      description:
        'Background scan of known compromised credential dumps related to common travel portals.',
      tags: ['identity', 'credentials', 'background-check'],
      detectedAt: iso,
    },
  ];

  return signals;
};

/**
 * Oracle-style seasonal resonance. This is deterministic and local – no hooks.
 */
const computeSeasonalResonance = (): ResonanceFactors => {
  const now = new Date();
  const month = now.getMonth(); // 0–11
  let season: string;

  if (month === 11 || month <= 1) season = 'winter';
  else if (month <= 4) season = 'spring';
  else if (month <= 7) season = 'summer';
  else season = 'autumn';

  const base: Record<
    string,
    Pick<
      ResonanceFactors,
      'safetyScore' | 'authenticityScore' | 'patternClarity' | 'travelRisk'
    >
  > = {
    winter: {
      safetyScore: 0.82,
      authenticityScore: 0.9,
      patternClarity: 0.88,
      travelRisk: 0.4,
    },
    spring: {
      safetyScore: 0.76,
      authenticityScore: 0.86,
      patternClarity: 0.8,
      travelRisk: 0.45,
    },
    summer: {
      safetyScore: 0.7,
      authenticityScore: 0.78,
      patternClarity: 0.75,
      travelRisk: 0.6,
    },
    autumn: {
      safetyScore: 0.79,
      authenticityScore: 0.84,
      patternClarity: 0.83,
      travelRisk: 0.5,
    },
  };

  const core = base[season] ?? base['spring'];

  return {
    ...core,
    season,
    lastUpdated: now.toISOString(),
  };
};

/**
 * Design an emotionally resonant itinerary
 */
export const designItinerary = async (
  params: TravelDesignParams
): Promise<Itinerary> => {
  // Base itinerary structure
  const baseItinerary: Itinerary = {
    id: `itinerary-${Date.now()}`,
    title: '',
    description: '',
    mood: [params.mood],
    resonance: 0.7,
    locations: [],
    duration: 7,
    tags: [],
    createdAt: Date.now(),
    resonanceFactors: params.resonance ?? computeSeasonalResonance(),
  };

  // Apply mood-specific customizations
  const moodEnhancements: Record<TravelMood, Partial<Itinerary>> = {
    calm: {
      title: 'Serene Escape Journey',
      locations: ['Seaside village', 'Mountain retreat'],
      duration: 5,
      tags: ['relaxation', 'nature'],
    },
    adventurous: {
      title: 'Boundless Adventure Quest',
      locations: ['Mountain peaks', 'Jungle trails'],
      duration: 10,
      tags: ['adventure', 'exploration'],
    },
    blissful: {
      title: 'Blissful Harmony Retreat',
      locations: ['Tropical island', 'Lakeside cottage'],
      duration: 7,
      tags: ['luxury', 'wellness'],
    },
    solace: {
      title: 'Solace Seeker Voyage',
      locations: ['Desert oasis', 'Forest cabin'],
      duration: 4,
      tags: ['healing', 'solitude'],
    },
    discovery: {
      title: 'Curious Explorer Journey',
      locations: ['Ancient ruins', 'Cultural capital'],
      duration: 8,
      tags: ['culture', 'learning'],
    },
  };

  const enhancement = moodEnhancements[params.mood];

  // Apply mood enhancements
  const itinerary: Itinerary = {
    ...baseItinerary,
    ...enhancement,
    description:
      baseItinerary.description ||
      `A carefully crafted journey for ${params.mood} moments`,
  };

  // Apply Dreamweaver magic locally
  return applyDreamweaverMagic(itinerary, params.emotionalState);
};

/**
 * Activate dark web trawling mode
 */
export const activateDarkWebTrawling = async (
  soulprintId: string,
  mood: TravelMood,
  resonance: ResonanceFactors | null
): Promise<DarkWebSignal[]> => {
  // In production, this would use DarkStream Query Relay.
  // For now, we run a deterministic risk model based on mood.
  const signals = await simulateDarkWebTrawling(soulprintId, mood);

  // Optionally nudge description based on resonance profile
  if (resonance) {
    const riskBias = resonance.travelRisk ?? 0;
    return signals.map((s) => ({
      ...s,
      level:
        riskBias > 0.7 && s.level !== 'critical'
          ? 'high'
          : riskBias < 0.3 && s.level === 'high'
          ? 'medium'
          : s.level,
    }));
  }

  return signals;
};

/**
 * Generate poetic description for itinerary
 */
export const generatePoeticDescription = async (
  itinerary: Itinerary,
  mood: TravelMood
): Promise<string> => {
  const moodDescriptors: Record<TravelMood, string> = {
    calm: 'gentle, flowing like a calm river through',
    adventurous: 'thrilling, climbing peaks of excitement in',
    blissful: 'harmonious, bathing in golden light throughout',
    solace: 'reflective, holding space for inner peace during',
    discovery: 'illuminating, revealing hidden wonders across',
  };

  return `A ${moodDescriptors[mood]} ${itinerary.duration}-day journey, "${itinerary.title}". ${itinerary.description}`;
};

/**
 * Sync with Oracle resonance – local seasonal model.
 */
export const resonateWithOracle = async (): Promise<ResonanceFactors> => {
  return computeSeasonalResonance();
};
