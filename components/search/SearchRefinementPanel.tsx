'use client';

import * as React from 'react';
import { cn } from '@/lib/utils/cn';
import { Button } from '@/components/ui/button';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';

export type SortOption =
  | 'relevance'
  | 'price_low_high'
  | 'price_high_low'
  | 'shortest'
  | 'emotional_best';

export interface SearchRefinements {
  sort: SortOption;
  maxPrice?: number | null;
  flexibleDates?: boolean;
  hideOverwhelmingRoutes?: boolean;
  directOnly?: boolean;
}

export interface SearchRefinementPanelProps {
  refinements: SearchRefinements;
  onChange: (next: SearchRefinements) => void;
  disabled?: boolean;
}

const sortOptions: { value: SortOption; label: string; description: string }[] = [
  {
    value: 'relevance',
    label: 'Best balance',
    description: 'Smart mix of price, time and comfort.',
  },
  {
    value: 'price_low_high',
    label: 'Cheapest first',
    description: 'Put budget at the front of the queue.',
  },
  {
    value: 'price_high_low',
    label: 'Premium first',
    description: 'Show higher-end options before the rest.',
  },
  {
    value: 'shortest',
    label: 'Fastest route',
    description: 'Minimise total travel time and connections.',
  },
  {
    value: 'emotional_best',
    label: 'Best emotional match',
    description: 'Favour calmer, less intense journeys.',
  },
];

export const SearchRefinementPanel: React.FC<SearchRefinementPanelProps> = ({
  refinements,
  onChange,
  disabled,
}) => {
  const { currentLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const isLocked = !!disabled || currentLoad >= 95;

  const safeRefinements: SearchRefinements = React.useMemo(
    () => ({
      sort: refinements.sort ?? 'relevance',
      maxPrice:
        typeof refinements.maxPrice === 'number'
          ? refinements.maxPrice
          : null,
      flexibleDates: !!refinements.flexibleDates,
      hideOverwhelmingRoutes: !!refinements.hideOverwhelmingRoutes,
      directOnly: !!refinements.directOnly,
    }),
    [refinements],
  );

  const update = (patch: Partial<SearchRefinements>) => {
    onChange({
      ...safeRefinements,
      ...patch,
    });
  };

  const title = applyToneSofteners('Refine your results', currentLoad);
  const helper = applyToneSofteners(
    'Tweak price, time and emotional load so the results feel right for you.',
    currentLoad,
  );

  const labelClass = cn(
    'text-xs font-semibold text-soft-primary',
    isDyslexic && 'font-dyslexia',
  );
  const helperClass = cn(
    'text-xs text-soft-gray',
    isDyslexic && 'font-dyslexia',
  );
  const groupLabelClass = cn(
    'text-[11px] font-medium uppercase tracking-wide text-soft-gray',
    isDyslexic && 'font-dyslexia',
  );
  const checkboxLabelClass = cn(
    'text-xs text-soft-gray',
    isDyslexic && 'font-dyslexia',
  );

  return (
    <section
      aria-label={title}
      className="rounded-2xl border border-soft-gray-200 bg-soft-background/80 p-4 shadow-sm"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className={labelClass}>{title}</h2>
          <p className={helperClass}>{helper}</p>
        </div>
        {isLocked && (
          <p className="mt-1 text-[11px] text-soft-error sm:text-right">
            We&#39;ve paused refinements while your mind settles. Try again in a
            moment.
          </p>
        )}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)]">
        {/* Sort options */}
        <div className="space-y-2">
          <p className={groupLabelClass}>Sort by</p>
          <div className="flex flex-wrap gap-2">
            {sortOptions.map((option) => {
              const isActive = safeRefinements.sort === option.value;

              return (
                <Button
                  key={option.value}
                  type="button"
                  variant={isActive ? 'default' : 'outline'}
                  size="sm"
                  disabled={isLocked}
                  className={cn(
                    'text-xs',
                    isActive &&
                      'border-soft-primary bg-soft-primary text-white hover:bg-soft-primary/90',
                  )}
                  onClick={() => update({ sort: option.value })}
                >
                  {applyToneSofteners(option.label, currentLoad)}
                </Button>
              );
            })}
          </div>
          <p className={helperClass}>
            {applyToneSofteners(
              sortOptions.find((o) => o.value === safeRefinements.sort)
                ?.description ?? '',
              currentLoad,
            )}
          </p>
        </div>

        {/* Price + toggles */}
        <div className="space-y-3">
          <div className="space-y-1">
            <p className={groupLabelClass}>Budget focus</p>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={2000}
                step={50}
                disabled={isLocked}
                value={safeRefinements.maxPrice ?? 2000}
                onChange={(event) =>
                  update({
                    maxPrice: Number(event.target.value) || null,
                  })
                }
                aria-label="Maximum budget"
                className="h-1 w-full cursor-pointer rounded-full bg-soft-gray-200 accent-soft-primary"
              />
              <span className={helperClass}>
                {safeRefinements.maxPrice && safeRefinements.maxPrice < 2000
                  ? `Up to £${safeRefinements.maxPrice.toLocaleString()}`
                  : 'Any price'}
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <p className={groupLabelClass}>Calmer journey options</p>
            <div className="space-y-1">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={safeRefinements.hideOverwhelmingRoutes}
                  onChange={(event) =>
                    update({ hideOverwhelmingRoutes: event.target.checked })
                  }
                  className="h-3.5 w-3.5 cursor-pointer rounded border-soft-gray-300 text-soft-primary focus:ring-soft-primary"
                />
                <span className={checkboxLabelClass}>
                  Gently de-prioritise complex or high-stress itineraries.
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={safeRefinements.flexibleDates}
                  onChange={(event) =>
                    update({ flexibleDates: event.target.checked })
                  }
                  className="h-3.5 w-3.5 cursor-pointer rounded border-soft-gray-300 text-soft-primary focus:ring-soft-primary"
                />
                <span className={checkboxLabelClass}>
                  I&#39;m flexible by a few days if it keeps things calmer.
                </span>
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  disabled={isLocked}
                  checked={safeRefinements.directOnly}
                  onChange={(event) =>
                    update({ directOnly: event.target.checked })
                  }
                  className="h-3.5 w-3.5 cursor-pointer rounded border-soft-gray-300 text-soft-primary focus:ring-soft-primary"
                />
                <span className={checkboxLabelClass}>
                  Prefer direct journeys where possible.
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SearchRefinementPanel;
