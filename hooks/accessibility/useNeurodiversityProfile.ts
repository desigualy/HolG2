'use client';

import { useEffect, useState } from 'react';

const STORAGE_KEY = 'holidaygo_neuro_profile_v1';

/**
 * Local shape for the hook. Named "LocalNeurodiversityProfile" on
 * purpose to avoid clashing with any global "NeurodiversityProfile"
 * types you already have elsewhere.
 */
type LocalNeurodiversityProfile = {
  prefersShortBlocks?: boolean;
  prefersReducedMotion?: boolean;
  prefersHighContrast?: boolean;
  prefersAudioSupport?: boolean;
  prefersEmotionalLabeling?: boolean;
  notes?: string | null;
};

/**
 * Safely read from localStorage without blowing up on the server.
 */
function loadProfileFromStorage(): LocalNeurodiversityProfile | null {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as LocalNeurodiversityProfile;
    if (parsed && typeof parsed === 'object') {
      return parsed;
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[useNeurodiversityProfile] Failed to parse stored profile', error);
  }

  return null;
}

/**
 * Try to derive some sensible defaults from OS / browser settings.
 */
function deriveDefaults(): LocalNeurodiversityProfile {
  if (typeof window === 'undefined') {
    return {
      prefersShortBlocks: false,
      prefersReducedMotion: false,
      prefersHighContrast: false,
      prefersAudioSupport: false,
      prefersEmotionalLabeling: true,
      notes: null,
    };
  }

  const reducedMotion = window.matchMedia?.(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const highContrast = window.matchMedia?.(
    '(prefers-contrast: more)'
  ).matches;

  return {
    prefersShortBlocks: reducedMotion || false,
    prefersReducedMotion: reducedMotion || false,
    prefersHighContrast: highContrast || false,
    prefersAudioSupport: false,
    prefersEmotionalLabeling: true,
    notes: null,
  };
}

/**
 * Persist profile to localStorage in a safe way.
 */
function saveProfileToStorage(profile: LocalNeurodiversityProfile): void {
  if (typeof window === 'undefined') return;

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[useNeurodiversityProfile] Failed to save profile', error);
  }
}

/**
 * useNeurodiversityProfile
 *
 * Returns a stable preference object (or null) describing how the user
 * generally prefers to consume information – shorter blocks, reduced
 * motion, high contrast, etc.
 *
 * This is intentionally lightweight and non-clinical.
 */
export function useNeurodiversityProfile():
  | LocalNeurodiversityProfile
  | null {
  const [profile, setProfile] = useState<LocalNeurodiversityProfile | null>(
    () => loadProfileFromStorage() ?? deriveDefaults()
  );

  // Keep storage in sync when the profile changes.
  useEffect(() => {
    if (!profile) return;
    saveProfileToStorage(profile);
  }, [profile]);

  /**
   * Optional updater if you want to let users change their profile
   * elsewhere. Keeping it here avoids circular imports.
   */
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handler = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = loadProfileFromStorage();
      if (next) setProfile(next);
    };

    window.addEventListener('storage', handler);
    return () => window.removeEventListener('storage', handler);
  }, []);

  return profile;
}
