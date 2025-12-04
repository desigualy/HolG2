export interface ResonanceSample {
  value: number; // 0–100
  timestamp: string;
}

export function averageResonance(samples: ResonanceSample[]): number {
  if (!samples.length) return 0;
  const sum = samples.reduce((acc, s) => acc + s.value, 0);
  return sum / samples.length;
}
