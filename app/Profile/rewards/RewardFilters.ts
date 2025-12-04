// app/Profile/rewards/RewardFilters.ts
'use client';

import * as React from 'react';

import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';

interface RewardFiltersProps {
  activeFilter: string;
  onFilterChange: (value: string) => void;
  cognitiveLoad: number;
}

interface FilterOption {
  value: string;
  label: string;
  description: string;
}

const FILTER_OPTIONS: FilterOption[] = [
  {
    value: 'all',
    label: 'All rewards',
    description: 'Browse everything you can redeem.',
  },
  {
    value: 'featured',
    label: 'Featured',
    description: 'Editor-picked highlights and seasonal offers.',
  },
  {
    value: 'high_value',
    label: 'Big wins',
    description: 'High-impact rewards for saving up.',
  },
  {
    value: 'expiring_soon',
    label: 'Expiring soon',
    description: 'Rewards that won’t be around for long.',
  },
];

function normaliseFilterValue(value: string): string {
  if (!value) return 'all';
  const lower = value.toLowerCase();
  const match = FILTER_OPTIONS.find((opt) => opt.value === lower);
  return match ? match.value : 'all';
}

const RewardFilters = ({
  activeFilter,
  onFilterChange,
  cognitiveLoad,
}: RewardFiltersProps) => {
  const { isDyslexic } = useDyslexiaFont();

  const safeFilter = normaliseFilterValue(activeFilter);
  const softenedOptions = React.useMemo(
    () =>
      FILTER_OPTIONS.map((opt) => ({
        ...opt,
        label: applyToneSofteners(opt.label, cognitiveLoad),
        description: applyToneSofteners(opt.description, cognitiveLoad),
      })),
    [cognitiveLoad],
  );

  const containerClass = 'flex flex-col gap-3 sm:flex-row sm:items-center';
  const pillsClass =
    'flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scroll-smooth hide-scrollbar';
  const pillBaseClass =
    'whitespace-nowrap text-xs sm:text-sm px-3 py-1.5 rounded-full border transition-colors';
  const infoClass = (
    'text-xs text-soft-gray ' + (isDyslexic ? 'font-dyslexia' : '')
  ).trim();

  return React.createElement(
    'div',
    { className: containerClass },
    [
      React.createElement(
        'div',
        { key: 'pills', className: pillsClass },
        softenedOptions.map((opt) =>
          React.createElement(
            Button as any,
            {
              key: opt.value,
              type: 'button',
              variant: safeFilter === opt.value ? 'default' : 'outline',
              size: 'sm',
              onClick: () => onFilterChange(opt.value),
              className:
                pillBaseClass +
                ' ' +
                (safeFilter === opt.value
                  ? 'bg-soft-primary text-white border-soft-primary'
                  : 'border-soft-gray-200 text-soft-gray hover:border-soft-primary'),
            },
            opt.label,
          ),
        ),
      ),
      React.createElement(
        'div',
        { key: 'info', className: 'sm:text-right flex-1 min-w-0' },
        React.createElement(
          'p',
          { className: infoClass },
          softenedOptions.find((opt) => opt.value === safeFilter)?.description ??
            '',
        ),
      ),
    ],
  );
};

export { RewardFilters };
export default RewardFilters;
