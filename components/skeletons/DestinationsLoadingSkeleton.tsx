'use client';

import React from 'react';

export interface DestinationsLoadingSkeletonProps {
  /** How many destination skeleton cards to show */
  count?: number;
  /** Optional className override */
  className?: string;
}

const shimmer =
  'relative overflow-hidden before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.5s_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent';

const DestinationsLoadingSkeleton: React.FC<DestinationsLoadingSkeletonProps> = ({
  count = 6,
  className,
}) => {
  const items = Array.from({ length: count });

  return (
    <div
      className={
        className ??
        'mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'
      }
    >
      {items.map((_, idx) => (
        <div
          key={idx}
          className={`rounded-xl border border-slate-200 bg-slate-50 p-3 ${shimmer}`}
        >
          <div className="mb-3 h-28 rounded-lg bg-slate-200" />
          <div className="mb-2 h-4 w-2/3 rounded bg-slate-200" />
          <div className="mb-1 h-3 w-1/2 rounded bg-slate-200" />
          <div className="h-3 w-5/6 rounded bg-slate-200" />
        </div>
      ))}
    </div>
  );
};

export default DestinationsLoadingSkeleton;
