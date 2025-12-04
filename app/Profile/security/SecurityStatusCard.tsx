// app/Profile/security/SecurityStatusCard.tsx
'use client';

import { ReactNode } from 'react';

import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { Skeleton } from '@/components/ui/skeleton';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

interface SecurityStatusCardProps {
  icon: ReactNode;
  label: string;
  value: string | number;
  status: string;
  loading?: boolean;
}

export default function SecurityStatusCard({
  icon,
  label,
  value,
  status,
  loading = false,
}: SecurityStatusCardProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  // FIXED: second argument must be a number
  const tonedLabel = applyToneSofteners(label, currentLoad);

  if (loading) {
    return (
      <EmotionalCard title={tonedLabel}>
        <div className="p-4 flex items-center gap-4">
          <Skeleton className="w-8 h-8 rounded-lg" />
          <div className="flex-1">
            <Skeleton className="h-4 w-3/4 mb-2" />
            <Skeleton className="h-6 w-1/2" />
          </div>
        </div>
      </EmotionalCard>
    );
  }

  return (
    <EmotionalCard title={tonedLabel}>
      <div className="p-4 flex items-center gap-4">
        <div className="bg-soft-gray-100 p-2 rounded-lg">{icon}</div>
        <div>
          <p
            className={`text-soft-gray text-sm ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {tonedLabel}
          </p>

          <p
            className={`text-lg font-gentle mt-1 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {value}
          </p>
        </div>
      </div>
    </EmotionalCard>
  );
}
