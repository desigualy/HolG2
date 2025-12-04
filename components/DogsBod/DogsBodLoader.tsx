'use client';

import React from 'react';

export interface DogsBodLoaderProps {
  /** Optional message override */
  message?: string;
  /** Optional compact variant for inline use */
  compact?: boolean;
  /** Optional className override */
  className?: string;
}

const DogsBodLoader: React.FC<DogsBodLoaderProps> = ({
  message,
  compact = false,
  className,
}) => {
  const text =
    message ??
    'DogsBod-i is checking your connection, caching tips, and lining up fresh content…';

  if (compact) {
    return (
      <span
        className={
          className ??
          'inline-flex items-center gap-2 text-xs text-slate-600'
        }
      >
        <span className="inline-block h-3 w-3 animate-spin rounded-full border-[2px] border-slate-300 border-t-slate-700" />
        {text}
      </span>
    );
  }

  return (
    <div
      className={
        className ??
        'mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-slate-200 bg-white/80 p-4 text-center shadow-sm backdrop-blur'
      }
    >
      <div className="relative flex h-10 w-10 items-center justify-center">
        <span className="absolute h-10 w-10 animate-spin rounded-full border-2 border-slate-200 border-t-slate-700" />
        <span className="relative text-[10px] font-semibold text-slate-700">
          DB
        </span>
      </div>
      <p className="text-xs text-slate-700">{text}</p>
      <p className="text-[10px] text-slate-400">
        This may take a moment if your network is slow or offline caching is warming up.
      </p>
    </div>
  );
};

export default DogsBodLoader;
