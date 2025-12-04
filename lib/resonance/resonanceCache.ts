// lib/resonance/resonanceCache.ts

/**
 * Resonance Cache
 *
 * This module is deliberately **server-safe**:
 * - No `window`
 * - No direct access to browser APIs
 * - No React hooks
 *
 * It is a plain TypeScript module that can be imported from both:
 * - Server components / route handlers
 * - Client components / hooks (via safe wrapper functions)
 *
 * Pages like `/InstallApp`, `/Login`, `/maintenance`, `/offline-mode`, etc.
 * call `getSessionResonance()` or `getSessionResonanceSafe()` from here.
 */

import type { EmotionalState } from '@/types/emotional';

export interface ResonanceEventPayload {
  level: number;
  source: string;
  context?: Record<string, unknown>;
  /**
   * Optional explicit timestamp; if omitted we use Date.now().
   */
  timestamp?: number;
}

/**
 * Internal event record for debugging / analytics.
 */
interface ResonanceLogEntry extends Required<ResonanceEventPayload> {
  id: string;
}

/**
 * Minimal structural emotional context used for weighting resonance.
 */
interface EmotionalContextLike {
  calm?: number;
  focus?: number;
  [key: string]: unknown;
}

/**
 * Normalises an unknown emotional context into a simple `{ calm, focus }` pair.
 */
function toEmotionalContextState(context: unknown): EmotionalContextLike | null {
  if (!context || typeof context !== 'object') return null;
  const record = context as EmotionalContextLike;
  const calm = typeof record.calm === 'number' ? record.calm : 0.5;
  const focus = typeof record.focus === 'number' ? record.focus : 0.5;
  return { calm, focus };
}

/**
 * Simple deterministic ID generator.
 * We keep this here to avoid dragging in any heavy deps.
 */
let counter = 0;
const nextId = (): string => {
  counter += 1;
  const now = Date.now().toString(16);
  const c = counter.toString(16).padStart(6, '0');
  return `rs_${now}${c}`;
};

/**
 * Session resonance state.
 *
 * Level is roughly 0–10 (like a slider):
 * 0–2 = flat / low
 * 3–4 = neutral
 * 5–6 = engaged
 * 7–8 = high
 * 9–10 = critical / overload
 */
export interface SessionResonance {
  level: number;
  lastUpdated: number;
  source?: string;
}

/**
 * Soul-level resonance object returned by `resonanceCache.get(...)`.
 * This is what quantumInterface expects: `{ value: number, ... }`.
 */
export interface SoulResonance {
  soulId: string;
  level: string;
  value: number;
  sessionLevel: number;
}

/**
 * In-memory resonance log for diagnostics (server/runtime-local).
 */
const resonanceLog: ResonanceLogEntry[] = [];

/**
 * Core cache implementation.
 *
 * NOTE: This is intentionally **not** a singleton by itself.
 * The exported `resonanceCache` instance below is what most callers use.
 */
export class ResonanceCache {
  private session: SessionResonance | null = null;

  /**
   * Records an event and updates the session resonance level.
   */
  public record(payload: ResonanceEventPayload): SessionResonance {
    const now = payload.timestamp ?? Date.now();
    const level = this.clampLevel(payload.level);

    this.session = {
      level,
      lastUpdated: now,
      source: payload.source,
    };

    resonanceLog.push({
      id: nextId(),
      level,
      source: payload.source,
      context: payload.context ?? {},
      timestamp: now,
    });

    return this.session;
  }

  /**
   * Returns the current session resonance, or `null` if none has been recorded.
   */
  public getSession(): SessionResonance | null {
    return this.session;
  }

  /**
   * Returns the current session level in [0, 1].
   * If nothing has been recorded yet, defaults to 0.5.
   */
  public getSessionValue(): number {
    if (!this.session) return 0.5;
    return this.session.level / 10;
  }

  /**
   * Returns a "safe" session resonance for server/pre-render:
   *
   * - Does not throw
   * - Returns a neutral state if nothing has been recorded or if anything fails
   */
  public getSessionResonanceSafe(): SessionResonance {
    try {
      const s = this.session;
      if (!s) {
        return {
          level: 5,
          lastUpdated: Date.now(),
          source: 'resonanceCache:default',
        };
      }
      return s;
    } catch {
      return {
        level: 5,
        lastUpdated: Date.now(),
        source: 'resonanceCache:fallback',
      };
    }
  }

  /**
   * Returns a soul-level resonance object:
   *
   *   const resonance = await resonanceCache.get(soulId, level, emotionalContext);
   *   const value = resonance.value;
   *
   * Contract:
   * - Returns a Promise<SoulResonance>
   * - `value` is in [0, 1]
   * - Never throws; on failure it falls back to value = 0.5
   */
  public async get(
    soulId: string,
    level: string,
    emotionalContext?: EmotionalState
  ): Promise<SoulResonance> {
    try {
      // Base from session (0–1)
      const sessionBase = this.session ? this.session.level / 10 : 0.5;

      // Deterministic factor for soul+level
      const idKey = `${soulId}:${level}`.slice(-128);
      const idFactor = this.hashToUnitInterval(idKey);

      // Optional emotional weighting if we have a structured context
      let emoFactor = 1;
      if (emotionalContext && typeof emotionalContext === 'object') {
        const state = toEmotionalContextState(emotionalContext);
        if (state) {
          const calm =
            typeof state.calm === 'number' ? state.calm : 0.5;
          const focus =
            typeof state.focus === 'number' ? state.focus : 0.5;
          // Map calm/focus average (0–1) into ~0.7–1.3 multiplier
          const avg = (calm + focus) / 2;
          emoFactor = 0.7 + avg * 0.6;
        }
      }

      // Blend components
      const raw = (sessionBase * 0.6 + idFactor * 0.4) * emoFactor;
      const value = Math.min(1, Math.max(0, raw));
      const now = Date.now();

      return {
        soulId,
        level,
        value,
        sessionLevel: this.session ? this.session.level : 5,
      };
    } catch {
      return {
        soulId,
        level,
        value: 0.5,
        sessionLevel: this.session ? this.session.level : 5,
      };
    }
  }

  /**
   * Contextual resonance for non-soul-specific scenarios (e.g. route/view).
   *
   * Never throws; on failure it falls back to 0.5
   */
  public async getContextualResonance(
    contextKey: string,
    _emotionalContext?: unknown
  ): Promise<number> {
    try {
      // Base from current session level; default to neutral 0.5
      const baseLevel = this.session ? this.session.level / 10 : 0.5;

      // Add a deterministic context factor so different nodes/contexts
      // don’t all collapse to the same value.
      const trimmedKey = contextKey.slice(-64);
      const contextFactor = this.hashToUnitInterval(trimmedKey);

      const raw = baseLevel * 0.7 + contextFactor * 0.3;
      return Math.min(1, Math.max(0, raw));
    } catch {
      return 0.5;
    }
  }

  private clampLevel(level: number): number {
    if (!Number.isFinite(level)) return 5;
    if (level < 0) return 0;
    if (level > 10) return 10;
    return Math.round(level);
  }

  /**
   * Maps an arbitrary string to a float in [0, 1].
   */
  private hashToUnitInterval(input: string): number {
    if (!input) return 0.5;

    let hash = 0;
    for (let i = 0; i < input.length; i += 1) {
      hash = (hash * 31 + input.charCodeAt(i)) & 0xffffffff;
    }

    // Normalise to 0–1
    return (hash >>> 0) / 0xffffffff;
  }
}

/**
 * Singleton-like instance used by most callers.
 */
export const resonanceCache = new ResonanceCache();

/**
 * Convenience wrapper for server / pre-render usage.
 */
export function getSessionResonanceSafe(): SessionResonance {
  return resonanceCache.getSessionResonanceSafe();
}

/**
 * Convenience wrapper to read current session resonance.
 */
export function getSessionResonance(): SessionResonance | null {
  return resonanceCache.getSession();
}

/**
 * Expose the log for any admin / debug tooling.
 */
export function getResonanceLog(): ResonanceLogEntry[] {
  return [...resonanceLog];
}
