// app/Profile/security/PasswordStrengthMeter.ts
'use client';

import * as React from 'react';

export interface PasswordStrengthMeterProps {
  /**
   * Strength value from 0–100, where higher is stronger.
   */
  strength: number;
}

interface StrengthDescriptor {
  label: string;
  helper: string;
  className: string;
}

function normaliseStrength(value: number): number {
  if (!Number.isFinite(value)) return 0;
  if (value < 0) return 0;
  if (value > 100) return 100;
  return Math.round(value);
}

function describeStrength(strength: number): StrengthDescriptor {
  const s = normaliseStrength(strength);

  if (s === 0) {
    return {
      label: 'Start typing…',
      helper: 'Use at least 12 characters with a mix of words, numbers and symbols.',
      className: 'bg-soft-gray-200',
    };
  }

  if (s < 35) {
    return {
      label: 'Very weak',
      helper: 'Too easy to guess. Add more length and avoid common phrases.',
      className: 'bg-soft-error/70',
    };
  }

  if (s < 60) {
    return {
      label: 'Could be stronger',
      helper: 'Better, but you can still improve it with more uniqueness.',
      className: 'bg-soft-warning/80',
    };
  }

  if (s < 85) {
    return {
      label: 'Strong',
      helper: 'This is a solid password. Consider using a manager to store it.',
      className: 'bg-soft-success/80',
    };
  }

  return {
    label: 'Very strong',
    helper: 'Great work. Keep it unique to this account.',
    className: 'bg-soft-success',
  };
}

const PasswordStrengthMeter = ({
  strength,
}: PasswordStrengthMeterProps): React.ReactElement => {
  const normalised = normaliseStrength(strength);
  const descriptor = describeStrength(strength);

  const barOuterClass =
    'mt-2 h-2 w-full rounded-full bg-soft-gray-100 overflow-hidden';
  const barInnerClass =
    'h-full rounded-full transition-all duration-300 ' + descriptor.className;
  const labelClass = 'mt-1 text-xs font-semibold text-soft-primary';
  const helperClass = 'text-[11px] text-soft-gray';

  return React.createElement(
    'div',
    { className: 'space-y-1' },
    [
      React.createElement(
        'div',
        { key: 'bar', className: barOuterClass },
        React.createElement('div', {
          className: barInnerClass,
          style: { width: `${normalised}%` },
        }),
      ),
      React.createElement(
        'div',
        { key: 'label' },
        [
          React.createElement(
            'div',
            { key: 'title', className: labelClass },
            descriptor.label,
          ),
          React.createElement(
            'p',
            { key: 'helper', className: helperClass },
            descriptor.helper,
          ),
        ],
      ),
    ],
  );
};

export { PasswordStrengthMeter };
export default PasswordStrengthMeter;
