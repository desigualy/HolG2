// utils/emotionalUtils.ts
//
// Emotional context helper for UI + routing decisions.
// Kept standalone (no deep imports) so it can be used
// safely from anywhere in the app.

export type EmotionalVector = [number, number, number]; // [valence, arousal, dominance]

export type EmotionalContextLabel =
  | 'calm'
  | 'neutral'
  | 'focused'
  | 'elevated'
  | 'overwhelmed'
  | 'distressed';

export type EmotionalContext = {
  label: EmotionalContextLabel;
  intensity: number; // 0–1
  vector: EmotionalVector;
  /**
   * Higher = user is more likely to need softer UI, clearer copy,
   * and less cognitive load.
   */
  cognitiveSensitivity: number; // 0–1
  tags: string[];
};

/**
 * Normalise a number into 0–1, clamped.
 */
const clamp01 = (value: number): number =>
  Math.max(0, Math.min(1, value));

/**
 * Simple magnitude of the VAD vector, normalised.
 */
const computeIntensity = ([v, a, d]: EmotionalVector): number => {
  const magnitude = Math.sqrt(v * v + a * a + d * d);
  // VAD range is typically [-1, 1]; max magnitude ≈ sqrt(3*1^2) ~= 1.732
  return clamp01(magnitude / 1.75);
};

/**
 * Rough heuristic: combine arousal and negative valence
 * to estimate cognitive sensitivity.
 */
const computeCognitiveSensitivity = ([v, a]: EmotionalVector): number => {
  const negValence = clamp01((-v + 1) / 2); // -1 => 1, 1 => 0
  const highArousal = clamp01((a + 1) / 2); // -1 => 0, 1 => 1
  return clamp01((negValence * 0.7) + (highArousal * 0.3));
};

const pickLabel = (vector: EmotionalVector, intensity: number): EmotionalContextLabel => {
  const [v, a] = vector;

  if (intensity < 0.15) return 'neutral';

  // Calm: positive or neutral valence, low arousal
  if (v >= 0 && a < -0.2 && intensity < 0.5) return 'calm';

  // Focused: neutral valence, moderate arousal
  if (Math.abs(v) < 0.3 && a >= -0.1 && a <= 0.6) return 'focused';

  // Distressed / overwhelmed: negative valence, high arousal
  if (v < -0.3 && a > 0.4 && intensity > 0.6) {
    return intensity > 0.8 ? 'overwhelmed' : 'distressed';
  }

  // Elevated: positive valence, higher arousal
  if (v > 0.3 && a > 0.2) return 'elevated';

  return 'neutral';
};

const buildTags = (label: EmotionalContextLabel, intensity: number, sensitivity: number): string[] => {
  const tags = new Set<string>();

  tags.add(`label:${label}`);
  tags.add(`intensity:${intensity >= 0.66 ? 'high' : intensity >= 0.33 ? 'medium' : 'low'}`);
  tags.add(`sensitivity:${sensitivity >= 0.66 ? 'high' : sensitivity >= 0.33 ? 'medium' : 'low'}`);

  if (label === 'overwhelmed' || label === 'distressed') {
    tags.add('ui:soften');
    tags.add('copy:reassure');
  }

  if (label === 'focused') {
    tags.add('ui:compact');
    tags.add('copy:direct');
  }

  if (label === 'elevated') {
    tags.add('ui:engage');
  }

  return Array.from(tags);
};

/**
 * Compute a compact emotional context summary from a VAD vector.
 * This is intentionally self-contained; other layers can map it
 * to tone, routing, or agent behaviour.
 */
export const getEmotionalContext = (vector: EmotionalVector): EmotionalContext => {
  const [v, a, d] = vector;

  if (
    typeof v !== 'number' ||
    typeof a !== 'number' ||
    typeof d !== 'number' ||
    !Number.isFinite(v) ||
    !Number.isFinite(a) ||
    !Number.isFinite(d)
  ) {
    // Fail-safe neutral context
    const safe: EmotionalVector = [0, 0, 0];
    return {
      label: 'neutral',
      intensity: 0,
      vector: safe,
      cognitiveSensitivity: 0,
      tags: ['invalid:vector', 'label:neutral', 'intensity:low', 'sensitivity:low'],
    };
  }

  const clampedVector: EmotionalVector = [
    Math.max(-1, Math.min(1, v)),
    Math.max(-1, Math.min(1, a)),
    Math.max(-1, Math.min(1, d)),
  ];

  const intensity = computeIntensity(clampedVector);
  const cognitiveSensitivity = computeCognitiveSensitivity(clampedVector);
  const label = pickLabel(clampedVector, intensity);
  const tags = buildTags(label, intensity, cognitiveSensitivity);

  return {
    label,
    intensity,
    vector: clampedVector,
    cognitiveSensitivity,
    tags,
  };
};

export default getEmotionalContext;
