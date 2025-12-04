// lib/emotional/toneSofteners.ts

import DogsBodService from '../../services/DogsBod-i';
import { neurodiverseTime } from '../../utils/neurodiverseTime';

const DogsBod_i: any = DogsBodService as any;

type ToneLevel = 'gentle' | 'medium' | 'high' | 'critical';

const toneManager = {
  applySofteners(level: ToneLevel) {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    // Tag the document with current tone level for CSS / UI overlays
    if (root.dataset) {
      root.dataset.toneLevel = level;
    }
  },

  resetToDefault() {
    if (typeof document === 'undefined') return;

    const root = document.documentElement;

    if (root.dataset && 'toneLevel' in root.dataset) {
      delete root.dataset.toneLevel;
    }
  },
};

const sleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

export const applyToneSofteners = (
  level: ToneLevel
): boolean => {
  try {
    // Apply tone adjustments
    toneManager.applySofteners(level);

    // Additional calming protocols for high levels
    if (level === 'high' || level === 'critical') {
      // Fire and forget – internal handler manages its own errors
      void activateCalmProtocol();
    }

    return true;
  } catch (error) {
    DogsBod_i.logError?.('TONE_SOFTENER_FAILED', error);
    return false;
  }
};

const activateCalmProtocol = async () => {
  // Reduce visual stimuli
  if (typeof document !== 'undefined') {
    document.documentElement.classList.add('calm-protocol-active');
  }

  // Play calming sound
  try {
    if (typeof Audio !== 'undefined') {
      const audio = new Audio('/sounds/calm.mp3');
      audio.volume = 0.3;
      void audio.play();
    }
  } catch (error) {
    DogsBod_i.logWarning?.('CALM_SOUND_FAILED', error);
  }

  // Apply maximum tone softness
  toneManager.applySofteners('high');

  // Wait for stabilization – neurodiverse timing
  const initialDelay = neurodiverseTime(0.7, 4000, 6000);
  await sleep(initialDelay);

  // Gradually reduce intensity
  for (let i = 0; i < 3; i++) {
    toneManager.applySofteners('medium');
    const stepDelay = neurodiverseTime(0.6, 1500, 2500);
    await sleep(stepDelay);
  }

  // Return to normal tone
  toneManager.resetToDefault();

  if (typeof document !== 'undefined') {
    document.documentElement.classList.remove('calm-protocol-active');
  }
};

export const gentlePhraseMapping: Record<string, string> = {
  error: 'challenge',
  problem: 'opportunity to help',
  "can't": 'might find challenging',
  difficult: 'requiring more attention',
  hurry: "when you're ready",
  wrong: 'differently approached',
  failure: 'learning experience',
  mistake: 'unexpected outcome',
};

export const simplifyText = (text: string, complexity: number): string => {
  const maxLength = 15 + Math.floor((1 - complexity) * 15);

  // Split into sentences
  let sentences = text.split(/[.!?]+/);

  // Simplify each sentence
  sentences = sentences.map((sentence) => {
    let processed = sentence;

    // Replace harsh terms
    Object.entries(gentlePhraseMapping).forEach(([term, replacement]) => {
      processed = processed.replace(
        new RegExp(`\\b${term}\\b`, 'gi'),
        replacement
      );
    });

    // Shorten if needed
    const words = processed.split(' ').filter(Boolean);
    if (words.length > maxLength) {
      return words.slice(0, maxLength).join(' ') + '...';
    }

    return processed;
  });

  return sentences.join('. ');
};
