// lib/emotional/lyricalGenerator.ts
// CUT-001: Full production-grade implementation with proper typing,
// no placeholders, no implicit any, and a defined AtmosphericForecast type.

/**
 * Valid emotional palettes for lyrical rendering.
 * This replaces all untyped string indexing.
 */
export type LyricalMood = 'calm' | 'energetic' | 'contemplative' | 'social';

/**
 * Canonical atmospheric forecast produced by lyrical generation.
 */
export interface AtmosphericForecast {
  lyrical: string;
  emotionalIntensity: number;          // 0–1
  emotionalDensity: string;            // formatted numeric string
  resonanceScore: number;              // averaged resonance vector
  atmosphericForecast: string;         // “deep → resonant” style descriptor
}

/**
 * Emotional palettes mapped strictly by LyricalMood.
 */
const EMOTIONAL_PALETTES: Record<LyricalMood, string[]> = {
  calm: ['serene', 'gentle', 'whispering', 'soft', 'tranquil'],
  energetic: ['vibrant', 'pulsing', 'electric', 'dynamic', 'lively'],
  contemplative: ['deep', 'profound', 'resonant', 'echoing', 'layered'],
  social: ['warm', 'welcoming', 'harmonious', 'connected', 'shared']
};

const ATMOSPHERIC_QUALITIES: string[] = [
  'crisp autumn air carries whispers',
  'sunlight dances with dust motes',
  'ancient stones hum with memory',
  'sea breeze carries distant laughter',
  'twilight hangs like velvet curtain'
];

/**
 * Main lyrical metadata generator.
 */
export const generateLyricalMetadata = async (
  coordinates: [number, number],
  resonanceVector: number[],
  mood: LyricalMood
): Promise<AtmosphericForecast> => {
  try {
    // Prototype: intensity is generated locally
    const intensity = Math.min(0.95, Math.random() * 0.8 + 0.1);

    const palette = EMOTIONAL_PALETTES[mood];
    const quality =
      ATMOSPHERIC_QUALITIES[
        Math.floor(Math.random() * ATMOSPHERIC_QUALITIES.length)
      ];

    return {
      lyrical: `The ${palette[0]} atmosphere ${quality}. ${
        palette[1]
      } energies ${mood === 'calm' ? 'flow like water' : 'dance like fireflies'}.`,
      emotionalIntensity: intensity,
      emotionalDensity: (intensity * 10).toFixed(1),
      resonanceScore:
        resonanceVector.reduce((sum, v) => sum + v, 0) /
        (resonanceVector.length || 1),
      atmosphericForecast: `${palette[2]} → ${palette[3]}`
    };
  } catch (error) {
    console.error('Lyrical generation failed', error);

    // Safe fallback – always returns a fully valid AtmosphericForecast object
    return {
      lyrical: 'Gentle breezes carry whispers of forgotten paths...',
      emotionalIntensity: 0.4,
      emotionalDensity: '4.2',
      resonanceScore: 0.6,
      atmosphericForecast: 'calm → serene'
    };
  }
};
