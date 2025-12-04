export type EmotionTone =
  | 'calm'
  | 'focused'
  | 'stressed'
  | 'fatigued'
  | 'excited'
  | 'neutral';

export interface ToneSample {
  tone: EmotionTone;
  intensity: number; // 0–100
}

export function filterByTone(samples: ToneSample[], tone: EmotionTone): ToneSample[] {
  return samples.filter((s) => s.tone === tone);
}
