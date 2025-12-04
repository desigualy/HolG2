// app/Profile/rewards/ResonanceReward.tsx
'use client';

import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { Skeleton } from '@/components/ui/skeleton';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

interface ResonanceRewardProps {
  label: string;
  value: number;
  emotion: string;
  loading?: boolean;
}

export default function ResonanceReward({
  label,
  value,
  emotion,
  loading = false,
}: ResonanceRewardProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  // applyToneSofteners expects a number as second arg
  const softenedLabel = applyToneSofteners(label, currentLoad);
  const valueText = value.toLocaleString();

  if (loading) {
    return (
      <EmotionalCard title={softenedLabel}>
        <div className="p-4">
          <Skeleton className="h-5 w-3/4 mb-3" />
          <Skeleton className="h-8 w-full" />
        </div>
      </EmotionalCard>
    );
  }

  return (
    <EmotionalCard title={softenedLabel}>
      <div className="p-4">
        <p
          className={`text-2xl font-gentle mt-1 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {valueText}
        </p>
        {emotion && (
          <p
            className={`text-soft-gray text-xs mt-2 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {emotion}
          </p>
        )}
      </div>
    </EmotionalCard>
  );
}
