import React from 'react';
import EmotionMeter from '@/components/Common/EmotionMeter';
import type { EmotionTone } from '@/components/Common/EmotionChip';

export interface EmotionSummaryCardProps {
  intensity: number;
  tone: EmotionTone;
  summary: string;
}

const EmotionSummaryCard: React.FC<EmotionSummaryCardProps> = ({
  intensity,
  tone,
  summary,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <h3 className="text-sm font-semibold text-zinc-100">Emotion Summary</h3>
      <p className="text-xs text-zinc-300">{summary}</p>
      <EmotionMeter
        tone={tone}
        value={intensity}
        label={tone}
      />
    </section>
  );
};

export default EmotionSummaryCard;
