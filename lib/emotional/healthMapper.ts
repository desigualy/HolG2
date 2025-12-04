// lib/emotional/healthMapper.ts

import type {
  ResonanceLevel,
} from '@/lib/emotional/emotionalStateDetector';

import type {
  SessionHealthLevel,
} from '@/types/emotional/health';

/**
 * Canonical mapping from fine-grained resonance to coarse session health.
 * Adjust this table if you tweak emotionalStateDetector's output.
 */
export function classifyHealthFromResonance(
  level: ResonanceLevel | 'fragmented',
): SessionHealthLevel {
  switch (level) {
    case 'overwhelmed':
      return 'CRITICAL';

    case 'stressed':
      return 'HIGH';

    case 'fragmented':
      return 'FRAGMENTED';

    case 'engaged':
      return 'LOW';

    case 'calm':
    default:
      return 'LOW';
  }
}
