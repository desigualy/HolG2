export interface ResonanceSample {
  value: number; // 0–100
  timestamp: string;
}

export interface ResonanceStats {
  average: number;
  min: number;
  max: number;
}

export function calculateResonanceStats(
  samples: ResonanceSample[],
): ResonanceStats {
  if (!samples.length) {
    return { average: 0, min: 0, max: 0 };
  }
  let min = samples[0].value;
  let max = samples[0].value;
  let sum = 0;
  for (const s of samples) {
    sum += s.value;
    if (s.value < min) min = s.value;
    if (s.value > max) max = s.value;
  }
  return {
    average: sum / samples.length,
    min,
    max,
  };
}
