'use client';

import * as React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { applyToneSofteners } from '@/lib/emotional/tone';

export interface PaginationControlsProps {
  currentPage: number;
  totalPages: number;
  /**
   * Base path for links, e.g. "/Blog" or "/search/results".
   */
  basePath?: string;
  /**
   * Additional query parameters (search filters, etc.)
   * that should be preserved across pages.
   */
  extraParams?: Record<string, string | undefined>;
  /**
   * Optional callback for controlled pagination flows.
   * If provided, it will be called instead of performing
   * a full navigation when the user clicks a control.
   */
  onPageChange?: (page: number) => void;
  /**
   * Explicit external disable flag.
   */
  disabled?: boolean;
}

function clampPage(page: number, totalPages: number): number {
  if (!Number.isFinite(page)) return 1;
  if (page < 1) return 1;
  if (page > totalPages) return totalPages;
  return page;
}

function buildHref(
  page: number,
  basePath: string,
  extraParams?: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();

  if (extraParams) {
    for (const [key, value] of Object.entries(extraParams)) {
      if (typeof value === 'string' && value.length > 0) {
        params.set(key, value);
      }
    }
  }

  const safePage = clampPage(page, Number.POSITIVE_INFINITY);
  if (safePage > 1) {
    params.set('page', String(safePage));
  } else {
    params.delete('page');
  }

  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

function getWindowPages(
  currentPage: number,
  totalPages: number,
  windowSize = 5,
): number[] {
  const clamped = clampPage(currentPage, totalPages);
  const half = Math.floor(windowSize / 2);
  let start = clamped - half;
  let end = clamped + half;

  if (start < 1) {
    end += 1 - start;
    start = 1;
  }

  if (end > totalPages) {
    const diff = end - totalPages;
    start = Math.max(1, start - diff);
    end = totalPages;
  }

  const pages: number[] = [];
  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }
  return pages;
}

export const PaginationControls: React.FC<PaginationControlsProps> = ({
  currentPage,
  totalPages,
  basePath = '/',
  extraParams,
  onPageChange,
  disabled,
}) => {
  const { currentLoad } = useCognitiveLoad();
  const { isDyslexic } = useDyslexiaFont();

  const clampedCurrent = clampPage(currentPage, totalPages || 1);
  const safeTotal = Math.max(1, totalPages || 1);

  // When cognitive load is very high, we gently reduce interaction.
  const cognitiveLock = currentLoad >= 95;
  const isDisabled = !!disabled || cognitiveLock || safeTotal <= 1;

  const pages = getWindowPages(clampedCurrent, safeTotal, 5);

  const labelClass = cn(
    'text-xs text-soft-gray',
    isDyslexic && 'font-dyslexia',
  );

  const handleClick = (
    event: React.MouseEvent<HTMLAnchorElement | HTMLButtonElement>,
    page: number,
  ) => {
    if (!onPageChange) return;
    event.preventDefault();
    onPageChange(page);
  };

  if (safeTotal <= 1 && !cognitiveLock) {
    // No pagination needed, but keep a minimal footprint.
    return null;
  }

  const softenedTitle = applyToneSofteners('Page navigation', currentLoad);

  return (
    <nav
      aria-label={softenedTitle}
      className="inline-flex flex-col items-center gap-1"
    >
      {cognitiveLock && (
        <p className={labelClass}>
          Your mind looks tired. Controls are paused for a moment – breathe,
          then try again.
        </p>
      )}

      <div className="flex items-center gap-1 rounded-full border border-soft-gray-200 bg-soft-background px-2 py-1 shadow-sm">
        {/* Previous */}
        <Link
          href={buildHref(clampedCurrent - 1, basePath, extraParams)}
          aria-label="Previous page"
          aria-disabled={isDisabled || clampedCurrent === 1}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full text-xs',
            'transition-colors',
            clampedCurrent === 1 || isDisabled
              ? 'cursor-not-allowed text-soft-gray-300'
              : 'text-soft-primary hover:bg-soft-primary/10',
          )}
          onClick={(event) =>
            (isDisabled || clampedCurrent === 1) ?
              event.preventDefault() :
              handleClick(event, clampedCurrent - 1)
          }
        >
          <ChevronLeft className="h-4 w-4" />
        </Link>

        {/* Page numbers */}
        {pages[0] > 1 && (
          <>
            <Link
              href={buildHref(1, basePath, extraParams)}
              aria-label="Go to page 1"
              className={cn(
                'flex h-8 min-w-[2rem] items-center justify-center rounded-full px-2 text-xs',
                clampedCurrent === 1
                  ? 'bg-soft-primary text-white'
                  : 'text-soft-primary hover:bg-soft-primary/10',
              )}
              onClick={(event) =>
                isDisabled ? event.preventDefault() : handleClick(event, 1)
              }
            >
              1
            </Link>
            {pages[0] > 2 && (
              <span className="px-1 text-xs text-soft-gray-400">…</span>
            )}
          </>
        )}

        {pages.map((page) => (
          <Link
            key={page}
            href={buildHref(page, basePath, extraParams)}
            aria-label={`Go to page ${page}`}
            aria-current={page === clampedCurrent ? 'page' : undefined}
            className={cn(
              'flex h-8 min-w-[2rem] items-center justify-center rounded-full px-2 text-xs',
              'transition-colors',
              page === clampedCurrent
                ? 'bg-soft-primary text-white'
                : 'text-soft-primary hover:bg-soft-primary/10',
            )}
            onClick={(event) =>
              isDisabled ? event.preventDefault() : handleClick(event, page)
            }
          >
            {page}
          </Link>
        ))}

        {pages[pages.length - 1] < safeTotal && (
          <>
            {pages[pages.length - 1] < safeTotal - 1 && (
              <span className="px-1 text-xs text-soft-gray-400">…</span>
            )}
            <Link
              href={buildHref(safeTotal, basePath, extraParams)}
              aria-label={`Go to page ${safeTotal}`}
              className={cn(
                'flex h-8 min-w-[2rem] items-center justify-center rounded-full px-2 text-xs',
                'transition-colors',
                clampedCurrent === safeTotal
                  ? 'bg-soft-primary text-white'
                  : 'text-soft-primary hover:bg-soft-primary/10',
              )}
              onClick={(event) =>
                isDisabled ? event.preventDefault() : handleClick(event, safeTotal)
              }
            >
              {safeTotal}
            </Link>
          </>
        )}

        {/* Next */}
        <Link
          href={buildHref(clampedCurrent + 1, basePath, extraParams)}
          aria-label="Next page"
          aria-disabled={isDisabled || clampedCurrent === safeTotal}
          className={cn(
            'flex h-8 w-8 items-center justify-center rounded-full text-xs',
            'transition-colors',
            clampedCurrent === safeTotal || isDisabled
              ? 'cursor-not-allowed text-soft-gray-300'
              : 'text-soft-primary hover:bg-soft-primary/10',
          )}
          onClick={(event) =>
            (isDisabled || clampedCurrent === safeTotal) ?
              event.preventDefault() :
              handleClick(event, clampedCurrent + 1)
          }
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      <p className={labelClass}>
        Page {clampedCurrent} of {safeTotal}
      </p>
    </nav>
  );
};

export default PaginationControls;
