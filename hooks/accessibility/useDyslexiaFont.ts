'use client';

import { useState, useEffect, useCallback } from 'react';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';

const STORAGE_KEY = 'dyslexiaFontEnabled';

/**
 * useDyslexiaFont
 *
 * - Reads the user's preference from localStorage on first render
 *   (browser only, SSR-safe).
 * - Applies dyslexia-friendly styles whenever the flag changes.
 * - Exposes the current state plus a toggle handler.
 */
export const useDyslexiaFont = () => {
  const [isEnabled, setIsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;

    try {
      const savedPreference = window.localStorage.getItem(STORAGE_KEY);
      return savedPreference === 'true';
    } catch {
      return false;
    }
  });

  // Apply styles whenever the flag changes
  useEffect(() => {
    applyDyslexiaStyles(isEnabled);
  }, [isEnabled]);

  const toggleDyslexiaFont = useCallback(() => {
    setIsEnabled((prev) => {
      const next = !prev;

      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(STORAGE_KEY, String(next));
        } catch {
          // Swallow storage errors silently – UX only.
        }
      }

      return next;
    });
  }, []);

  return {
    isDyslexic: isEnabled,
    toggleDyslexiaFont,
  };
};

export default useDyslexiaFont;
