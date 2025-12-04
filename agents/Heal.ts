// agents/Heal.ts
// Quantum Heal orchestration helper for HolidayGo2.com.
//
// This module provides a small, production-grade interface for recording
// "healing" snapshots based on emotional state and context. It is intentionally
// side-effect–minimal and safe to call from both client and server code.

import type { EmotionalState } from '@/types/emotional';

export interface HealEventContext {
  route?: string;
  source?: string;
  trigger?: string;
  soulprintId?: string;
  tags?: string[];
  emotionalState?: EmotionalState;
}

export interface HealSnapshot {
  level: 'stable' | 'elevated' | 'strained' | 'critical';
  score: number; // 0–1 normalised load index
  createdAt: string;
  context?: HealEventContext;
}

function normaliseScore(raw: number): number {
  if (!Number.isFinite(raw)) return 0;
  if (raw < 0) return 0;
  if (raw > 1) return 1;
  return raw;
}

/**
 * Record a Heal snapshot from the current emotional/route context.
 *
 * This does NOT talk to any external services; it simply folds the
 * emotionalState into a stable 0–1 score and classifies it into a level.
 * Callers are free to persist or stream the snapshot elsewhere.
 */
export async function recordHealEvent(
  context: HealEventContext = {}
): Promise<HealSnapshot> {
  const { emotionalState } = context;

  let score = 0;

  if (emotionalState) {
    const {
      intensity = 0.5,
      stressLevel = 0.0,
      fatigueLevel = 0.0,
      overwhelmLevel = 0.0,
    } = emotionalState as any;

    const weighted =
      intensity * 0.25 +
      stressLevel * 0.3 +
      fatigueLevel * 0.25 +
      overwhelmLevel * 0.2;

    score = normaliseScore(weighted);
  }

  const level: HealSnapshot['level'] =
    score < 0.35
      ? 'stable'
      : score < 0.6
        ? 'elevated'
        : score < 0.8
          ? 'strained'
          : 'critical';

  const snapshot: HealSnapshot = {
    level,
    score,
    createdAt: new Date().toISOString(),
    context,
  };

  try {
    if (typeof console !== 'undefined') {
      console.info?.('[Heal] snapshot', snapshot);
    }
  } catch {
    // Heal must never throw because of logging
  }

  return snapshot;
}

// ---------------------------------------------------------------------------
// Backwards-compatible default export
// ---------------------------------------------------------------------------

/**
 * Default Heal function – kept compatible with the old stub signature.
 * Anywhere that imported `Heal` as a function can now call it directly.
 */
export const Heal = recordHealEvent;

export default Heal;
