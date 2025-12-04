// lib/cognitive/cognitiveLoadMetrics.ts

import { CognitiveLoadLevel } from '@/types/user';

export interface CognitiveLoadMetrics {
  level: CognitiveLoadLevel;
  score: number; // 0–100
  factors: {
    tasksInFlight: number;
    interruptionsPerHour: number;
    emotionalResonance: number; // 0–1
  };
  notes?: string;
}

/**
 * Core calculator used by auth/emotional services.
 * Rough heuristic – can be evolved later without breaking API.
 */
export function cognitiveLoadMetrics(params: {
  tasksInFlight?: number;
  interruptionsPerHour?: number;
  emotionalResonance?: number;
}): CognitiveLoadMetrics {
  const tasks = Math.max(0, params.tasksInFlight ?? 0);
  const interruptions = Math.max(0, params.interruptionsPerHour ?? 0);
  const resonance = Math.min(1, Math.max(0, params.emotionalResonance ?? 0.5));

  // Simple heuristic:
  // - tasks and interruptions push load up
  // - higher resonance softens the blow slightly
  let rawScore = tasks * 8 + interruptions * 5;
  rawScore = rawScore * (1 - (resonance - 0.5) * 0.3);
  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  let level: CognitiveLoadLevel = 'LOW';
  if (score >= 75) level = 'CRITICAL';
  else if (score >= 50) level = 'HIGH';
  else if (score >= 25) level = 'MEDIUM';

  return {
    level,
    score,
    factors: {
      tasksInFlight: tasks,
      interruptionsPerHour: interruptions,
      emotionalResonance: resonance
    },
    notes:
      level === 'CRITICAL'
        ? 'Cognitive load is critical – strongly soften tone and reduce demands.'
        : level === 'HIGH'
        ? 'Cognitive load is high – simplify flows and slow down pacing.'
        : level === 'MEDIUM'
        ? 'Moderate load – keep things structured and predictable.'
        : 'Load is low – user has spare attention bandwidth.'
  };
}
