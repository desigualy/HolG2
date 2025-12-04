
import React from 'react';

export type EmotionTone =
  | 'calm'
  | 'focused'
  | 'stressed'
  | 'fatigued'
  | 'excited'
  | 'neutral';

export interface EmotionChipProps {
  tone: EmotionTone;
  label?: string;
  intensity?: number; // 0–100
}

const toneColor: Record<EmotionTone, string> = {
  calm: 'bg-sky-900/70 border-sky-500 text-sky-100',
  focused: 'bg-emerald-900/70 border-emerald-500 text-emerald-100',
  stressed: 'bg-red-900/70 border-red-500 text-red-100',
  fatigued: 'bg-zinc-900/70 border-zinc-500 text-zinc-100',
  excited: 'bg-amber-900/70 border-amber-400 text-amber-100',
  neutral: 'bg-zinc-900/70 border-zinc-600 text-zinc-200',
};

export const EmotionChip: React.FC<EmotionChipProps> = ({
  tone,
  label,
  intensity,
}) => {
  const text = label ?? tone.charAt(0).toUpperCase() + tone.slice(1);
  const hasIntensity = typeof intensity === 'number';

  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px]',
        toneColor[tone],
      ].join(' ')}
    >
      <span>{text}</span>
      {hasIntensity && (
        <span className="text-[10px] text-zinc-300">
          {Math.max(0, Math.min(100, intensity!)).toFixed(0)}%
        </span>
      )}
    </span>
  );
};

export default EmotionChip;
