
import React from 'react';
import EmotionChip, { EmotionTone } from '@/components/Common/EmotionChip';
import EmotionMeter from '@/components/Common/EmotionMeter';

export interface EmotionalCardProps {
  title: string;
  description?: string;
  tone: EmotionTone;
  intensity: number; // 0–100
}

export const EmotionalCard: React.FC<EmotionalCardProps> = ({
  title,
  description,
  tone,
  intensity,
}) => {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2 text-sm">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-zinc-100 font-semibold text-sm">{title}</h3>
        <EmotionChip tone={tone} intensity={intensity} />
      </div>
      {description && (
        <p className="text-[13px] text-zinc-300">{description}</p>
      )}
      <EmotionMeter tone={tone} value={intensity} label="Signal strength" />
    </article>
  );
};

export default EmotionalCard;
