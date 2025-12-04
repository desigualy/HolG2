// lib/emotional/tone.ts

/**
 * Tone helpers: map resonance & emotional state into language hints
 * so that agents can soften or sharpen their wording in a consistent way.
 */

import type { EmotionalState, ResonanceLevel } from './emotionalStateService';

export interface ToneProfile {
  /**
   * How soft the wording should be: 0 = direct, 1 = very gentle.
   */
  softness: number;

  /**
   * How much to prioritise reassurance vs. efficiency.
   * 0 = purely task-focused, 1 = purely emotional support.
   */
  reassuranceBias: number;

  /**
   * Suggest a rough "voice" style for copy components.
   */
  voice: 'matter-of-fact' | 'encouraging' | 'soothing' | 'alert';
}

/**
 * Compute a tone profile based on emotional state & resonance.
 */
export function getToneProfile(
  state: EmotionalState,
  resonance: ResonanceLevel
): ToneProfile {
  let softness = 0.3;
  let reassuranceBias = 0.3;
  let voice: ToneProfile['voice'] = 'matter-of-fact';

  switch (resonance) {
    case 'calm':
      softness = 0.4;
      reassuranceBias = 0.4;
      voice = 'encouraging';
      break;
    case 'engaged':
      softness = 0.25;
      reassuranceBias = 0.3;
      voice = 'matter-of-fact';
      break;
    case 'stressed':
      softness = 0.6;
      reassuranceBias = 0.7;
      voice = 'soothing';
      break;
    case 'overwhelmed':
      softness = 0.85;
      reassuranceBias = 0.9;
      voice = 'soothing';
      break;
  }

  const upper = state.toUpperCase();

  if (upper === 'FATIGUED' || upper === 'DISCONNECTED') {
    softness = Math.max(softness, 0.7);
    reassuranceBias = Math.max(reassuranceBias, 0.8);
    voice = 'soothing';
  }

  if (upper === 'CURIOUS' || upper === 'FOCUSED') {
    softness = Math.min(softness, 0.4);
    reassuranceBias = Math.min(reassuranceBias, 0.4);
    voice = 'encouraging';
  }

  return {
    softness: Math.min(Math.max(softness, 0), 1),
    reassuranceBias: Math.min(Math.max(reassuranceBias, 0), 1),
    voice,
  };
}

/**
 * Apply tone softening to a text message.
 * This is intentionally small and predictable.
 */
export function applyToneSofteners(message: string, profile: ToneProfile): string {
  const trimmed = message.trim();
  if (!trimmed) return trimmed;

  const { softness, reassuranceBias } = profile;

  let result = trimmed;

  if (softness > 0.5 && !/[.!?]$/.test(result)) {
    result = `${result}.`;
  }

  if (reassuranceBias > 0.7 && !/you('| a)re doing great|you're okay|it's okay/i.test(result)) {
    result = `${result} You’re doing great, and you’re not alone in this.`;
  }

  return result;
}
