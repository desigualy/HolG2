'use client';

import React from 'react';

export interface DestinationsErrorFallbackProps {
  /** Optional error instance for debugging or logging */
  error?: Error | null;
  /** Called when the user taps “Try again” */
  onRetry?: () => void;
  /** Optional message override */
  message?: string;
  /** Optional className override */
  className?: string;
}

const DestinationsErrorFallback: React.FC<DestinationsErrorFallbackProps> = ({
  error,
  onRetry,
  message,
  className,
}) => {
  return (
    <div
      className={
        className ??
        'mx-auto flex max-w-xl flex-col gap-3 rounded-xl border border-red-200 bg-red-50/70 p-4 text-sm text-red-900'
      }
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-600 text-[11px] font-bold text-white">
          !
        </span>
        <div>
          <h2 className="text-sm font-semibold">
            Trouble loading destinations
          </h2>
          <p className="mt-1 text-xs text-red-900/80">
            {message ??
              'Something went wrong while fetching destination data. This is usually temporary.'}
          </p>
        </div>
      </div>

      {error && (
        <details className="rounded bg-red-100/70 p-2 text-[11px] text-red-900/90">
          <summary className="cursor-pointer font-medium">
            Technical details
          </summary>
          <pre className="mt-1 whitespace-pre-wrap text-[10px] leading-snug">
            {error.message}
          </pre>
        </details>
      )}

      {onRetry && (
        <div className="mt-1 flex justify-end">
          <button
            type="button"
            onClick={onRetry}
            className="rounded bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-1"
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
};

export default DestinationsErrorFallback;
