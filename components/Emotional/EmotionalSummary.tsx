
import React from 'react';
import type { EmotionTone } from '@/components/Common/EmotionChip';
import EmotionChip from '@/components/Common/EmotionChip';
import EmotionMeter from '@/components/Common/EmotionMeter';

export interface EmotionalSummaryProps {
  primaryTone: EmotionTone;
  intensity: number;
  summary: string;
  recommendations?: string[];
}

export const EmotionalSummary: React.FC<EmotionalSummaryProps> = ({
  primaryTone,
  intensity,
  summary,
  recommendations,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3 text-sm">
      <header className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-zinc-100 font-semibold text-sm">
            Emotional summary
          </h3>
          <p className="text-[11px] text-zinc-500">
            Primary tone and suggested adjustments for this project.
          </p>
        </div>
        <EmotionChip tone={primaryTone} intensity={intensity} />
      </header>
      <p className="text-[13px] text-zinc-300 whitespace-pre-wrap">{summary}</p>
      <EmotionMeter tone={primaryTone} value={intensity} label="Overall intensity" />
      {recommendations && recommendations.length > 0 && (
        <ul className="mt-1 space-y-1 text-[12px] text-zinc-300">
          {recommendations.map((rec, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-[3px] text-[10px] text-zinc-500">•</span>
              <span>{rec}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default EmotionalSummary;
