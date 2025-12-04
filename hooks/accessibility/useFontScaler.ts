// hooks/accessibility/useFontScaler.ts
import { useEffect } from 'react';

export const useFontScaler = () => {
  const scaleFont = (scaleFactor: number) => {
    document.documentElement.style.setProperty('--font-scale-factor', `${scaleFactor}`);
  };

  const resetFontScaling = () => {
    document.documentElement.style.removeProperty('--font-scale-factor');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => resetFontScaling();
  }, []);

  return { scaleFont, resetFontScaling };
};