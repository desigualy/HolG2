// components/ui/gauge.tsx
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';

interface GaugeRange {
  min: number;
  max: number;
  color: string;
}

type GaugeSize = 'small' | 'medium' | 'large';

interface GaugeProps {
  value: number;
  label?: string;
  unit?: string;
  ranges?: GaugeRange[];
  size?: GaugeSize;
  className?: string;
}

/**
 * Circular gauge used across HolidayGo2 for resonance / score visualisation.
 * - 0–100 by default, or uses provided ranges to detect colour.
 * - Accessible: includes aria-label with label + value + unit.
 */
export const Gauge: React.FC<GaugeProps> = ({
  value,
  label,
  unit,
  ranges,
  size = 'medium',
  className,
}) => {
  // Derive numeric domain
  const domainMin =
    ranges && ranges.length > 0 ? ranges[0].min : 0;
  const domainMax =
    ranges && ranges.length > 0 ? ranges[ranges.length - 1].max : 100;

  const clamped = Math.min(
    Math.max(value, domainMin),
    domainMax,
  );

  const percentage =
    domainMax === domainMin
      ? 0
      : ((clamped - domainMin) / (domainMax - domainMin)) * 100;

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (percentage / 100) * circumference;

  const resolvedColor =
    ranges?.find(
      (range) => clamped >= range.min && clamped <= range.max,
    )?.color ?? 'currentColor';

  const containerSize =
    size === 'small' ? 80 : size === 'large' ? 140 : 110;

  const trackWidth =
    size === 'small' ? 6 : size === 'large' ? 10 : 8;

  const valueFont =
    size === 'small'
      ? 'text-sm'
      : size === 'large'
      ? 'text-xl'
      : 'text-base';

  const labelFont =
    size === 'small'
      ? 'text-xs'
      : size === 'large'
      ? 'text-sm'
      : 'text-xs';

  const ariaLabelParts = [
    label ? String(label) : null,
    `${Math.round(percentage)}${unit ? ` ${unit}` : '%'}`,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-2',
        className,
      )}
      aria-label={ariaLabelParts.join(' – ')}
      role="img"
    >
      <div
        className="relative inline-flex items-center justify-center"
        style={{ width: containerSize, height: containerSize }}
      >
        <svg
          viewBox="0 0 100 100"
          className="block"
          aria-hidden="true"
        >
          {/* Track */}
          <circle
            className="text-gray-200 dark:text-gray-800"
            stroke="currentColor"
            strokeWidth={trackWidth}
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
          />
          {/* Value arc */}
          <circle
            stroke={resolvedColor}
            strokeWidth={trackWidth}
            fill="transparent"
            r={radius}
            cx="50"
            cy="50"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: '50% 50%',
              transition:
                'stroke-dashoffset 200ms ease-out, stroke 150ms ease-out',
            }}
          />
          {/* Value text */}
          <text
            x="50"
            y="50"
            textAnchor="middle"
            dominantBaseline="central"
            className={cn(
              'font-semibold text-gray-900 dark:text-gray-50',
              valueFont,
            )}
          >
            {Math.round(percentage)}
            {unit ? ` ${unit}` : '%'}
          </text>
        </svg>
      </div>

      {label && (
        <span
          className={cn(
            'text-gray-600 dark:text-gray-300',
            labelFont,
          )}
        >
          {label}
        </span>
      )}
    </div>
  );
};

export default Gauge;
