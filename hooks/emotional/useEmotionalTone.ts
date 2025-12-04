'use client';

import type { EmotionalTheme } from '@/context/ThemeContext';
import { useEmotionalTone as useThemeEmotionalTone } from '@/context/ThemeContext';

/**
 * Hook wrapper that exposes the emotional theme derived from the
 * ThemeContext. This is the canonical export for
 * `@/hooks/emotional/useEmotionalTone` and is re-exported from
 * `@/hooks/emotional` and `@/hooks`.
 */
export const useEmotionalTone = (): EmotionalTheme => {
  return useThemeEmotionalTone();
};

export default useEmotionalTone;
