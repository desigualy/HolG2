'use client';

import { useState, useEffect, useCallback } from 'react'; // Importing missing React hooks
import { applyToneSofteners } from '@/lib/emotional/tone'; // Make sure applyToneSofteners is imported correctly
import { useSession } from '@/context/SessionContext';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useEmotionalState } from './useEmotionalState';

// Local tone types – decoupled from lib/emotional/tone
export type ToneFormatting = {
  useDyslexiaFont?: boolean;
  [key: string]: any;
};

export type ToneProfile = {
  level: string;
  formatting: ToneFormatting;
  speechRate: number;
  [key: string]: any;
};

const DEFAULT_TONE_PROFILE: ToneProfile = {
  level: 'neutral',
  formatting: {
    useDyslexiaFont: false,
  },
  speechRate: 1,
};

export const useTone = () => {
  const [toneProfile, setToneProfile] =
    useState<ToneProfile>(DEFAULT_TONE_PROFILE);

  // Session: don’t force emotionalState/resonance on the type
  const session = useSession() as any;
  const sessionResonance: number | undefined =
    (session?.resonance as number | undefined) ?? undefined;
  const sessionEmotionalState: string | undefined =
    (session?.emotionalState as string | undefined) ?? undefined;

  // Cognitive load – only read what we need
  const { currentLoad } = useCognitiveLoad() as {
    currentLoad: number;
  };

  const { currentState } = useEmotionalState();

  // Derive base tone from current signals
  useEffect(() => {
    const baseResonance =
      typeof sessionResonance === 'number' ? sessionResonance : 0.5;
    
    // Access resonance from the snapshot in currentState
    const emotionalState =
      currentState?.snapshot?.resonance ?? sessionEmotionalState ?? 'calm'; // Use 'resonance' instead of 'state'

    // Simple, local adjustment logic
    let speechRate = 1;
    if (currentLoad > 0.7) speechRate = 0.85;
    else if (currentLoad < 0.3) speechRate = 1.05;

    const nextProfile: ToneProfile = {
      ...toneProfile,
      level: emotionalState,
      speechRate,
      formatting: {
        ...toneProfile.formatting,
      },
    };

    setToneProfile(nextProfile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentState, sessionResonance, sessionEmotionalState, currentLoad]);

  // Apply softening via lib helper
  const applySoftener = useCallback(
    (level: 'gentle' | 'medium' | 'high' | 'critical') => {
      // We don’t strictly know the return type, so treat it as any and merge
      const raw = applyToneSofteners(level, toneProfile as any) as any;

      const merged: ToneProfile = {
        ...toneProfile,
        ...(raw || {}),
        formatting: {
          ...toneProfile.formatting,
          ...(raw?.formatting || {}),
        },
      };

      setToneProfile(merged);
      return merged;
    },
    [toneProfile],
  );

  const resetTone = useCallback(() => {
    setToneProfile(DEFAULT_TONE_PROFILE);
  }, []);

  return {
    toneProfile,
    applySoftener,
    resetTone,
    isDyslexicMode: !!toneProfile.formatting.useDyslexiaFont,
    speechRate: toneProfile.speechRate,
  };
};
