'use client';

import React from 'react';

export type ResonanceIndicatorSize = 'small' | 'medium' | 'large' | 'compact';

export interface ResonanceIndicatorProps {
  /**
   * Primary resonance value.
   * Can be provided as 0–1 or 0–100; we normalise internally.
   */
  level?: number;
  /**
   * Alias for level used by some legacy callers.
   * Typically provided as 0–100; we still normalise.
   */
  resonanceLevel?: number;
  /**
   * Visual size variant.
   */
  size?: ResonanceIndicatorSize;
  /**
   * Optional extra CSS classes on the outer wrapper.
   */
  className?: string;
  /**
   * Whether to show the numeric percentage label.
   */
  showLabel?: boolean;
}

/**
 * Normalise any incoming resonance value to a 0–100 percentage.
 * Accepts 0–1 or 0–100; clamps out-of-range values.
 */
const normaliseToPercent = (value: number | undefined): number => {
  if (value == null || Number.isNaN(value)) return 0;

  // If it looks like a 0–1 float, scale it up.
  if (value <= 1) {
    return Math.max(0, Math.min(100, value * 100));
  }

  // Assume 0–100
  return Math.max(0, Math.min(100, value));
};

const sizeToPixels = (size: ResonanceIndicatorSize | undefined): number => {
  switch (size) {
    case 'compact':
      return 16;
    case 'small':
      return 20;
    case 'large':
      return 36;
    case 'medium':
    default:
      return 28;
  }
};

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({
  level,
  resonanceLevel,
  size = 'medium',
  className = '',
  showLabel = false,
}) => {
  // Prefer explicit level, fall back to resonanceLevel
  const raw = level != null ? level : resonanceLevel;
  const percent = normaliseToPercent(raw);

  const diameter = sizeToPixels(size);
  const strokeWidth = 3;
  const radius = (diameter - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  // Map percent to a hue: 0 = red, 120 = green.
  const hue = Math.round((percent / 100) * 120);
  const strokeColor = `hsl(${hue}, 80%, 50%)`;

  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      aria-label={`Resonance level ${Math.round(percent)} percent`}
    >
      <svg
        width={diameter}
        height={diameter}
        viewBox={`0 0 ${diameter} ${diameter}`}
        className="shrink-0"
      >
        {/* Background track */}
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          stroke="rgba(148, 163, 184, 0.35)" /* slate-400/35 */
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Active resonance arc */}
        <circle
          cx={diameter / 2}
          cy={diameter / 2}
          r={radius}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 300ms ease-out, stroke 300ms ease-out',
          }}
        />
      </svg>

      {showLabel && (
        <span className="ml-1 text-xs text-slate-600">
          {Math.round(percent)}%
        </span>
      )}
    </div>
  );
};

export default ResonanceIndicator;
