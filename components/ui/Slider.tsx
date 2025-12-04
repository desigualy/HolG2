'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

export interface SliderProps {
  value?: number[];
  defaultValue?: number[];
  min?: number;
  max?: number;
  step?: number;
  onValueChange?: (value: number[]) => void;
  className?: string;
}

/**
 * Lightweight slider that mimics the Radix slider API used elsewhere.
 * Exposes / accepts a single-number array for value/defaultValue.
 */
export const Slider: React.FC<SliderProps> = ({
  value,
  defaultValue,
  min = 0,
  max = 100,
  step = 1,
  onValueChange,
  className,
}) => {
  const isControlled = value !== undefined;
  const initial = (isControlled ? value : defaultValue)?.[0] ?? min;
  const [internalValue, setInternalValue] = React.useState(initial);

  const currentValue = isControlled ? (value as number[])[0] : internalValue;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    if (!isControlled) {
      setInternalValue(v);
    }
    onValueChange?.([v]);
  };

  return (
    <div className={cn('relative flex w-full items-center', className)}>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={currentValue}
        onChange={handleChange}
        className="w-full accent-slate-900"
      />
    </div>
  );
};
