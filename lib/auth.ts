// lib/auth.ts

import type { EmotionalState } from '../types/emotional';
import { getSoulprint } from '../utils/soulprintId';
import { applyToneSofteners } from '../lib/emotional/tone';
import { cognitiveLoadMetrics } from '../lib/cognitive/cognitiveLoadMetrics';

// Emotional resonance thresholds
const RESONANCE_LOW = 0.3;
const RESONANCE_HIGH = 0.8;

interface AuthResponse {
  user: SoulprintUser;
  accessToken: string;
  resonance: number;
  emotionalState: EmotionalState;
}

export interface SoulprintUser {
  soulprint: string;
  emotionalProfile: EmotionalProfile;
  accessToken?: string;
}

export interface EmotionalProfile {
  baselineResonance: number;
  stressTriggers: string[];
  supportPreferences: string[];
}

/**
 * Small wrapper so we always pass the 2nd argument expected by applyToneSofteners.
 */
function softenTone(level: 'low' | 'medium' | 'high' | 'critical') {
  try {
    // The second argument is a profile/options object in the underlying implementation.
    // We don't need it here, we just satisfy the signature.
    applyToneSofteners(level, {} as any);
  } catch {
    // Non-fatal: tone softening is best-effort only.
  }
}

/**
 * Map an emotional state to an approximate resonance value (0–1).
 * Local, deterministic, and independent of UI agents.
 */
function calculateResonance(state: EmotionalState): number {
  const s = String(state).toLowerCase();

  let base = 0.5;

  if (s.includes('distress') || s.includes('overwhelm') || s.includes('panic')) {
    base = 0.8;
  } else if (s.includes('stressed') || s.includes('alert')) {
    base = 0.65;
  } else if (s.includes('calm') || s.includes('grounded') || s.includes('relaxed')) {
    base = 0.35;
  } else if (s.includes('flat') || s.includes('numb')) {
    base = 0.25;
  }

  return Math.min(1, Math.max(0, Number(base.toFixed(3))));
}

/**
 * Minimal emotional profile generator.
 * In production you’d swap this for a real backend call.
 */
async function fetchEmotionalProfile(_soulprint: string): Promise<EmotionalProfile> {
  // Keep this deterministic and safe.
  return {
    baselineResonance: 0.5,
    stressTriggers: ['uncertain login outcomes', 'network instability'],
    supportPreferences: ['clear feedback', 'gentle pacing', 'retry options'],
  };
}

/**
 * Generate an access token with emotional metadata baked in.
 * This is NOT cryptographically secure – it’s just a stable local token.
 */
function generateEmotionalToken(soulprint: string, resonance: number): string {
  const payload = JSON.stringify({
    s: soulprint,
    r: Number(resonance.toFixed(3)),
    t: Date.now(),
  });
  return Buffer.from(payload).toString('base64');
}

/**
 * Parsed voice → emotional state plus resonance.
 */
interface ParsedVoiceState {
  emotionalState: EmotionalState;
  resonance: number;
}

/**
 * Very lightweight voice “emotion” parser.
 * Here the voiceSample is just a string; in a real system it would be a waveform fingerprint.
 */
async function parseVoiceEmotion(
  voiceSample: string,
  currentState: EmotionalState
): Promise<ParsedVoiceState> {
  const text = (voiceSample || '').toLowerCase();

  let state: EmotionalState = currentState;

  if (text.includes('tired') || text.includes('exhausted') || text.includes('overwhelmed')) {
    state = 'distressed' as EmotionalState;
  } else if (text.includes('angry') || text.includes('frustrated')) {
    state = 'stressed' as EmotionalState;
  } else if (text.includes('fine') || text.includes('ok') || text.includes('calm')) {
    state = 'calm' as EmotionalState;
  }

  const resonance = calculateResonance(state);
  return { emotionalState: state, resonance };
}

/**
 * Internal, silent authenticate variant used by voice flow for high-resonance states.
 */
async function silentAuthenticate(
  emotionalState: EmotionalState,
  precomputedResonance: number
): Promise<AuthResponse> {
  return authenticateWithResonance(emotionalState, precomputedResonance);
}

/**
 * Emotionally-aware authentication system
 * Uses soulprint instead of traditional credentials.
 */
export const authenticateWithResonance = async (
  emotionalState: EmotionalState,
  precomputedResonance?: number
): Promise<AuthResponse> => {
  try {
    // Get persistent soulprint identifier (typed as Promise<string> in this codebase).
    const soulprint = await getSoulprint();

    // Calculate emotional resonance score (0–1)
    const resonance =
      typeof precomputedResonance === 'number'
        ? precomputedResonance
        : calculateResonance(emotionalState);

    // Check for distress signals – local detection instead of calling React components
    if (resonance < RESONANCE_LOW || String(emotionalState).toLowerCase().includes('distress')) {
      softenTone('high');
    }

    // Adjust cognitive load based on emotional state & resonance
    const lowerState = String(emotionalState).toLowerCase();
    const tasksInFlight =
      lowerState.includes('overwhelm') || lowerState.includes('stressed') ? 5 : 2;
    const interruptionsPerHour =
      lowerState.includes('distress') || lowerState.includes('panic') ? 10 : 3;

    // Fire-and-forget; we don’t need the metric here
    cognitiveLoadMetrics({
      tasksInFlight,
      interruptionsPerHour,
      emotionalResonance: resonance,
    });

    // Generate access token with emotional metadata
    const accessToken = generateEmotionalToken(soulprint, resonance);

    return {
      user: {
        soulprint,
        emotionalProfile: await fetchEmotionalProfile(soulprint),
      },
      accessToken,
      resonance,
      emotionalState,
    };
  } catch (err: unknown) {
    handleAuthError(err, emotionalState);
    const message =
      err instanceof Error ? err.message : 'Unknown emotional-auth error during login.';
    softenTone('critical');
    throw new Error(message);
  }
};

/**
 * Voice-first authentication flow.
 */
export const voiceAuthenticate = async (
  voiceSample: string,
  emotionalState: EmotionalState
): Promise<AuthResponse> => {
  // Process voice sample through emotional parser
  const processed = await parseVoiceEmotion(voiceSample, emotionalState);

  // Route to appropriate authentication method
  if (processed.resonance > RESONANCE_HIGH) {
    return silentAuthenticate(processed.emotionalState, processed.resonance);
  } else {
    return authenticateWithResonance(processed.emotionalState, processed.resonance);
  }
};

/**
 * Fallback authentication for low-resonance states.
 * We keep the API shape (`triv` | `oracle`) but route both through the same
 * emotionally-aware core for now.
 */
export const fallbackAuthenticate = async (
  _fallbackMethod: 'triv' | 'oracle' = 'triv'
): Promise<AuthResponse> => {
  // For now, we default to a stabilised, calm state.
  const state = 'calm' as EmotionalState;
  return authenticateWithResonance(state);
};

/**
 * Emotionally-aware error handling.
 * This intentionally does NOT depend on DogsBod-i or CaptainFailSafe to avoid
 * cross-layer coupling and missing-module errors.
 */
const handleAuthError = (error: unknown, state: EmotionalState) => {
  const msg =
    error instanceof Error ? error.message : `Non-Error thrown in auth: ${String(error)}`;

  if (String(state).toLowerCase().includes('distress')) {
    softenTone('high');
  }

  // Minimal logging; a proper implementation would stream this into your
  // monitoring / Wake Seal / journaling system.
  console.error('[auth] emotionally-aware auth error:', msg);
};
