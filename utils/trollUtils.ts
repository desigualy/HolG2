// utils/trollUtils.ts

export type TrollSeverity = 'low' | 'medium' | 'high';

export interface TrollScanResult {
  isTroll: boolean;
  severity: TrollSeverity;
}

/**
 * Very lightweight, deterministic troll-signal analyser.
 *
 * This is deliberately conservative: it only flags content that clearly
 * matches a small set of toxic / hostile patterns. Everything else is
 * treated as non-troll to avoid false positives.
 */
const INSULT_KEYWORDS = [
  'idiot',
  'stupid',
  'moron',
  'loser',
  'dumb',
  'trash',
];

const AGGRESSIVE_PHRASES = [
  'shut up',
  'go away',
  'nobody cares',
];

const HARMFUL_PHRASES = [
  'kill yourself',
  'kys',
  'i hope you die',
];

function countMatches(text: string, patterns: string[]): number {
  let count = 0;
  for (const pattern of patterns) {
    if (text.includes(pattern)) {
      count += 1;
    }
  }
  return count;
}

export function analyseTrollSignal(text: string): TrollScanResult {
  const normalised = text.toLowerCase();

  const insultCount = countMatches(normalised, INSULT_KEYWORDS);
  const aggressiveCount = countMatches(normalised, AGGRESSIVE_PHRASES);
  const harmfulCount = countMatches(normalised, HARMFUL_PHRASES);

  if (harmfulCount > 0) {
    return {
      isTroll: true,
      severity: 'high',
    };
  }

  if (insultCount + aggressiveCount >= 2) {
    return {
      isTroll: true,
      severity: 'medium',
    };
  }

  if (insultCount + aggressiveCount === 1) {
    return {
      isTroll: true,
      severity: 'low',
    };
  }

  return {
    isTroll: false,
    severity: 'low',
  };
}

const trollUtils = {
  analyseTrollSignal,
};

export default trollUtils;
