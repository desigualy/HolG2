'use client';

import { useMemo } from 'react';
import { useNeurodiversityProfile } from './useNeurodiversityProfile';
import { useDyslexiaFont } from './useDyslexiaFont';

export interface AccessibilityFlags {
  prefersShortBlocks: boolean;
  prefersReducedMotion: boolean;
  prefersHighContrast: boolean;
  prefersAudioSupport: boolean;
  prefersEmotionalLabeling: boolean;
  isDyslexic: boolean;
  notes: string | null;
}

/**
 * useAccessibilityFlags
 *
 * Lightweight aggregator that turns the neurodiversity profile and
 * dyslexia font state into a single, convenient flags object.
 */
export function useAccessibilityFlags(): AccessibilityFlags {
  const profile = useNeurodiversityProfile();
  const { isDyslexic } = useDyslexiaFont();

  return useMemo<AccessibilityFlags>(() => {
    return {
      prefersShortBlocks: profile?.prefersShortBlocks ?? false,
      prefersReducedMotion: profile?.prefersReducedMotion ?? false,
      prefersHighContrast: profile?.prefersHighContrast ?? false,
      prefersAudioSupport: profile?.prefersAudioSupport ?? false,
      prefersEmotionalLabeling: profile?.prefersEmotionalLabeling ?? true,
      isDyslexic,
      notes: profile?.notes ?? null,
    };
  }, [
    profile?.prefersShortBlocks,
    profile?.prefersReducedMotion,
    profile?.prefersHighContrast,
    profile?.prefersAudioSupport,
    profile?.prefersEmotionalLabeling,
    profile?.notes,
    isDyslexic,
  ]);
}

export default useAccessibilityFlags;
