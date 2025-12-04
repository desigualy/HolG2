'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';

export type ResonanceBarSize = 'sm' | 'md' | 'lg';

export interface ResonanceBarProps {
  /**
   * Resonance value. If <= 1, it is treated as 0–1.
   * If > 1, it is treated as 0–100.
   */
  value: number;
  label?: string;
  showNumeric?: boolean;
  size?: ResonanceBarSize;
}

function normaliseValue(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value <= 1) return Math.max(0, Math.min(1, value)) * 100;
  return Math.max(0, Math.min(100, value));
}

function describeValue(percent: number): string {
  if (percent < 20) return 'Very low';
  if (percent < 40) return 'Low';
  if (percent < 60) return 'Balanced';
  if (percent < 80) return 'High';
  return 'Very high';
}

function colourClass(percent: number): string {
  if (percent < 20) return 'bg-soft-gray-300';
  if (percent < 40) return 'bg-soft-accent/70';
  if (percent < 60) return 'bg-soft-accent';
  if (percent < 80) return 'bg-soft-primary/80';
  return 'bg-soft-primary';
}

export const ResonanceBar: React.FC<ResonanceBarProps> = ({
  value,
  label,
  showNumeric = true,
  size = 'md',
}) => {
  const { isDyslexic } = useDyslexiaFont();
  const percent = normaliseValue(value);
  const description = describeValue(percent);

  const heightClass =
    size === 'sm' ? 'h-1.5' : size === 'lg' ? 'h-3' : 'h-2';
  const labelClass = cn(
    'text-xs text-soft-gray',
    isDyslexic && 'font-dyslexia',
  );
  const numericClass = cn(
    'text-xs font-semibold text-soft-primary',
    isDyslexic && 'font-dyslexia',
  );

  return (
    <div className="space-y-1" aria-label={label ?? 'Resonance level'}>
      {(label || showNumeric) && (
        <div className="flex items-center justify-between gap-2">
          {label && <span className={labelClass}>{label}</span>}
          {showNumeric && (
            <span className={numericClass}>
              {Math.round(percent)}% · {description}
            </span>
          )}
        </div>
      )}

      <div
        className={cn(
          'w-full overflow-hidden rounded-full bg-soft-gray-100',
          heightClass,
        )}
      >
        <div
          className={cn(
            'h-full rounded-full transition-all duration-300 ease-out',
            colourClass(percent),
          )}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
};

export default ResonanceBar;
