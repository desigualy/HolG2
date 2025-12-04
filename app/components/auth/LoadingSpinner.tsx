'use client';

import React from 'react';

export interface LoadingSpinnerProps {
  size?: 'sm' | 'md';
  label?: string;
}

const sizeClass: Record<'sm' | 'md', string> = {
  sm: 'h-3 w-3 border-[1.5px]',
  md: 'h-4 w-4 border-2',
};

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'sm', label }) => {
  return (
    <div className="inline-flex items-center gap-2 text-[11px] text-zinc-300">
      <span
        className={[
          'inline-block animate-spin rounded-full border-zinc-500 border-t-transparent',
          sizeClass[size],
        ].join(' ')}
      />
      {label && <span>{label}</span>}
    </div>
  );
};

export default LoadingSpinner;
