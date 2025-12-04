'use client';

import { useEffect, useState } from 'react';
import type { RefObject } from 'react';

export interface ScrollPosition {
  x: number;
  y: number;
}

/**
 * useScrollPosition
 *
 * Tracks scroll position for either:
 * - the element referenced by `targetRef`, or
 * - the window as a fallback.
 *
 * Primarily used as a dependency to react to scroll changes rather
 * than for the absolute position values.
 */
export function useScrollPosition<T extends HTMLElement>(
  targetRef: RefObject<T | null>
): ScrollPosition {
  const [position, setPosition] = useState<ScrollPosition>({ x: 0, y: 0 });

  useEffect(() => {
    const element = targetRef.current;
    const isWindowTarget = !element;

    const getPosition = (): ScrollPosition => {
      if (typeof window === 'undefined') {
        return { x: 0, y: 0 };
      }

      if (isWindowTarget) {
        return {
          x: window.scrollX,
          y: window.scrollY,
        };
      }

      return {
        x: element!.scrollLeft,
        y: element!.scrollTop,
      };
    };

    const handleScroll = () => {
      setPosition(getPosition());
    };

    if (typeof window === 'undefined') {
      return;
    }

    const target: EventTarget = isWindowTarget ? window : element!;
    target.addEventListener('scroll', handleScroll, { passive: true });

    // Initialise once
    handleScroll();

    return () => {
      target.removeEventListener('scroll', handleScroll);
    };
  }, [targetRef]);

  return position;
}

export default useScrollPosition;
