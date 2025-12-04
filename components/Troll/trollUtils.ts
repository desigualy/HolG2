export type TrollRisk = 'low' | 'medium' | 'high';

export interface TrollSignal {
  toxicityScore: number; // 0-1
  repetition: number; // 0-1
  capsLockRatio: number; // 0-1
}

export function evaluateTrollRisk(signal: TrollSignal): TrollRisk {
  const score =
    signal.toxicityScore * 0.5 +
    signal.repetition * 0.3 +
    signal.capsLockRatio * 0.2;

  if (score > 0.7) return 'high';
  if (score > 0.35) return 'medium';
  return 'low';
}
