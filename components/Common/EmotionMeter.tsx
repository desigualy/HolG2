
import React from 'react';
import type { EmotionTone } from './EmotionChip';

export interface EmotionMeterProps {
  tone: EmotionTone;
  value: number; // 0–100
  label?: string;
}

const barColor = (tone: EmotionTone) => {
  switch (tone) {
    case 'calm':
      return 'bg-sky-400';
    case 'focused':
      return 'bg-emerald-400';
    case 'stressed':
      return 'bg-red-500';
    case 'fatigued':
      return 'bg-zinc-500';
    case 'excited':
      return 'bg-amber-400';
    case 'neutral':
    default:
      return 'bg-zinc-400';
  }
};

export const EmotionMeter: React.FC<EmotionMeterProps> = ({
  tone,
  value,
  label,
}) => {
  const v = Math.max(0, Math.min(100, value));

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>{label ?? 'Intensity'}</span>
        <span>{v.toFixed(0)}%</span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-zinc-900 overflow-hidden">
        <div
          className={['h-full transition-[width] duration-300', barColor(tone)].join(' ')}
          style={{ width: `${v}%` }}
        />
      </div>
    </div>
  );
};

export default EmotionMeter;
