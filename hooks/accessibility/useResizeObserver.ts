'use client';

import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';

export interface ResizeObserverConfig {
  /**
   * Called on every resize observation.
   */
  onResize?: (entry: ResizeObserverEntry) => void;
  /**
   * Called once when resizing has "settled" after a short debounce.
   */
  onResizeEnd?: (entry: ResizeObserverEntry) => void;
  /**
   * Debounce window in ms for onResizeEnd.
   */
  debounceMs?: number;
}

export interface ResizeObserverResult {
  width: number;
  height: number;
}

/**
 * useResizeObserver
 *
 * Attaches a ResizeObserver to the given element ref and returns
 * the latest width/height. Designed to be safe in SSR/Edge contexts.
 */
export function useResizeObserver<T extends HTMLElement>(
  targetRef: RefObject<T | null>,
  config: ResizeObserverConfig = {}
): ResizeObserverResult {
  const { onResize, onResizeEnd, debounceMs = 150 } = config;

  const [size, setSize] = useState<ResizeObserverResult>({
    width: 0,
    height: 0,
  });

  const debounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const element = targetRef.current;
    if (!element || typeof window === 'undefined' || typeof ResizeObserver === 'undefined') {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;

      const box = entry.contentRect;
      const nextSize: ResizeObserverResult = {
        width: box.width,
        height: box.height,
      };

      setSize(nextSize);

      if (onResize) {
        onResize(entry);
      }

      if (onResizeEnd) {
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(() => {
          onResizeEnd(entry);
        }, debounceMs);
      }
    });

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(deounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, [targetRef, onResize, onResizeEnd, debounceMs]);

  return size;
}

export default useResizeObserver;
