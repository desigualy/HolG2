// hooks/accessibility/useReducedMotion.ts
import { useEffect } from 'react';

export const useReducedMotion = () => {
  const applyReducedMotion = () => {
    document.documentElement.classList.add('reduced-motion');
  };

  const removeReducedMotion = () => {
    document.documentElement.classList.remove('reduced-motion');
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => removeReducedMotion();
  }, []);

  return { applyReducedMotion, removeReducedMotion };
};