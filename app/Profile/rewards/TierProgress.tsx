// app/Profile/rewards/TierProgress.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

interface TierProgressProps {
  currentPoints: number;
  nextTier: string;
  pointsNeeded: number;
  cognitiveLoad: number;
}

export default function TierProgress({
  currentPoints,
  nextTier,
  pointsNeeded,
  cognitiveLoad,
}: TierProgressProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const progress = Math.min(
    100,
    (currentPoints / (currentPoints + pointsNeeded || 1)) * 100
  );

  const titleText = applyToneSofteners('Your Progress', totalLoad);
  const subtitleText = applyToneSofteners(
    `${pointsNeeded} points to ${nextTier}`,
    totalLoad
  );

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <span className={`text-sm ${isDyslexic ? 'font-dyslexia' : ''}`}>
          {titleText}
        </span>
        <span className="text-sm text-soft-gray">{subtitleText}</span>
      </div>

      <div className="w-full bg-soft-gray-200 rounded-full h-2.5">
        <div
          className="bg-soft-accent h-2.5 rounded-full transition-all duration-700 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex justify-between text-sm text-soft-gray">
        <span>{currentPoints} pts</span>
        <span>{currentPoints + pointsNeeded} pts</span>
      </div>
    </div>
  );
}
