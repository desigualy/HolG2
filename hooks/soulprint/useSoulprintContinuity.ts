// hooks/soulprint/useSoulprintContinuity.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  initializeSoulprint,
  captureResonanceSnapshot,
  detectSoulprintDrift,
  recoverSoulprint,
  persistSoulprint,
} from '@/lib/soulprint/soulprintService';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSessionMemory } from '@/hooks/useSessionMemory';

// Import cmatrix loosely so we don't care what it actually exports
import * as cmatrix from '@/lib/resonance/cmatrix';

// Local types to avoid value-as-type errors from '@/types/soulprint'
export type EmotionalState = string;

export interface Soulprint {
  id: string;
  stability: number;
  emotionalBaseline?: string;
  resonancePatterns?: Record<string, number>;
  // Any other fields are fine; TS is structural
  [key: string]: any;
}

export interface ResonanceSnapshot {
  timestamp: number;
  emotionalState: EmotionalState;
  resonanceLevel: number;
  cognitiveLoad: number;
  stability: number;
}

const RESONANCE_CAPTURE_INTERVAL = 10000; // 10-second resonance sampling
const DRIFT_CHECK_INTERVAL = 30000; // 30-second drift monitoring
const DRIFT_THRESHOLD = 0.45; // Stability threshold for Cmatrix activation
const RECOVERY_BACKOFF = [1000, 3000, 8000]; // Calm recovery pattern
const STABILITY_DECAY_RATE = 0.02; // Gentle stability decay per interval

// Sentinel used as "nothing stored yet" marker
const DEFAULT_SOULPRINT_MEMORY: Soulprint = {
  id: '__uninitialized__',
  stability: 0.8,
};

export function useSoulprintContinuity() {
  const [soulprint, setSoulprint] = useState<Soulprint | null>(null);
  const [stability, setStability] = useState<number>(0.8); // Initial stability
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>('integrating');
  const [driftLevel, setDriftLevel] = useState<number>(0);
  const [recoveryAttempts, setRecoveryAttempts] = useState<number>(0);

  const captureTimer = useRef<NodeJS.Timeout | null>(null);
  const driftTimer = useRef<NodeJS.Timeout | null>(null);

  // ---- EMOTIONAL RESONANCE INTEGRATION (FIXED) -------------------------

  // Do NOT destructure with types; treat hook as any and coerce
  const emotionalRaw = useEmotionalResonance() as any;

  const currentEmotion: EmotionalState =
    (emotionalRaw?.emotionalState as EmotionalState) ?? 'integrating';

  const coerceResonanceToNumber = (value: unknown): number => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return Number.isFinite(parsed) ? parsed : 0.5;
    }
    return 0.5;
  };

  const resonanceLevel: number = coerceResonanceToNumber(
    emotionalRaw?.resonanceLevel
  );

  const { loadState } = useCognitiveLoad();

  // Correct usage of useSessionMemory: T extends MemoryData (non-null)
  const { memory, storeMemory } = useSessionMemory<Soulprint>(
    'soulprint',
    DEFAULT_SOULPRINT_MEMORY
  );

  // Initialize soulprint from storage or create new
  const initialize = useCallback(async () => {
    try {
      setEmotionalState('awakening');

      // If session memory already has a real soulprint, use it
      if (memory && memory.id !== DEFAULT_SOULPRINT_MEMORY.id) {
        setSoulprint(memory);
        setStability(
          typeof memory.stability === 'number' ? memory.stability : 0.8
        );
        setEmotionalState('grounded');
        return;
      }

      // Initialize new or stored soulprint
      const freshSoulprint = await initializeSoulprint();
      setSoulprint(freshSoulprint);
      setStability(freshSoulprint.stability ?? 0.8);
      setEmotionalState('calibrating');

      // Store in session memory
      await storeMemory(freshSoulprint);
    } catch (err) {
      console.error('Soulprint initialization failed:', err);
      setEmotionalState('disoriented');

      // Attempt recovery / re-init
      setTimeout(initialize, 3000);
    }
  }, [memory, storeMemory]);

  // Capture resonance snapshot
  const captureSnapshot = useCallback(async () => {
    if (!soulprint) return;

    try {
      const snapshot: ResonanceSnapshot = {
        timestamp: Date.now(),
        emotionalState: currentEmotion,
        resonanceLevel, // numeric now
        cognitiveLoad: loadState.percentage,
        stability,
      };

      // Update soulprint with new snapshot
      const updatedSoulprint = await captureResonanceSnapshot(
        soulprint,
        snapshot
      );
      setSoulprint(updatedSoulprint);

      // Gentle stability decay
      setStability(prev => Math.max(0.1, prev - STABILITY_DECAY_RATE));
    } catch (err) {
      console.warn('Resonance capture failed gently', err);
    }
  }, [
    soulprint,
    currentEmotion,
    resonanceLevel,
    loadState.percentage,
    stability,
  ]);

  // Attempt soulprint recovery
  const attemptRecovery = useCallback(async () => {
    if (!soulprint) return;

    try {
      setRecoveryAttempts(prev => prev + 1);
      setEmotionalState('reintegrating');

      // latestSnapshot is optional in recoverSoulprint, so this call is valid
      const recovered = await recoverSoulprint(soulprint);
      setSoulprint(recovered);
      setStability(recovered.stability ?? 0.8);
      setDriftLevel(0);
      setEmotionalState('recovered');

      // Reset attempts on success
      setRecoveryAttempts(0);
    } catch (err) {
      console.warn('Recovery attempt failed gently', err);
      setEmotionalState('wavering');

      // Schedule next recovery attempt with backoff
      const delay =
        RECOVERY_BACKOFF[
          Math.min(recoveryAttempts, RECOVERY_BACKOFF.length - 1)
        ];
      setTimeout(() => {
        // Re-call the same callback
        attemptRecovery();
      }, delay);
    }
  }, [soulprint, recoveryAttempts]);

  // Detect and handle soulprint drift
  const checkForDrift = useCallback(async () => {
    if (!soulprint) return;

    try {
      const drift = await detectSoulprintDrift(soulprint, {
        emotionalState: currentEmotion,
        cognitiveLoad: loadState.percentage,
      } as any);

      // detectSoulprintDrift returns { driftScore, details }
      setDriftLevel(drift.driftScore);

      if (drift.driftScore > DRIFT_THRESHOLD) {
        setEmotionalState('fragmenting');

        // Try to activate Oracle's Cmatrix overlay if available
        const maybeOverlay =
          (cmatrix as any).activateCmatrixOverlay ??
          (cmatrix as any).triggerCmatrixOverlay;

        if (typeof maybeOverlay === 'function') {
          maybeOverlay(soulprint.id, drift.driftScore);
        } else {
          console.debug(
            '[Cmatrix] Overlay function not available, drift =',
            drift.driftScore
          );
        }

        // Attempt automatic recovery
        await attemptRecovery();
      }
    } catch (err) {
      console.warn('Drift detection failed softly', err);
    }
  }, [soulprint, currentEmotion, loadState.percentage, attemptRecovery]);

  // Manual stabilization
  const stabilize = useCallback((boost: number = 0.15) => {
    setStability(prev => Math.min(1, prev + boost));
    setEmotionalState('stabilizing');

    // Gentle normalization
    setTimeout(() => {
      setEmotionalState('centered');
    }, 1000);
  }, []);

  // Persist soulprint state
  const persistState = useCallback(async () => {
    if (!soulprint) return;

    try {
      await persistSoulprint(soulprint);
      await storeMemory(soulprint);
    } catch (err) {
      console.warn('Soulprint persistence failed gently', err);
    }
  }, [soulprint, storeMemory]);

  // Initialize on mount / persist on unmount
  useEffect(() => {
    initialize();

    return () => {
      // Persist state on unmount
      void persistState();

      // Cleanup timers
      if (captureTimer.current) clearInterval(captureTimer.current);
      if (driftTimer.current) clearInterval(driftTimer.current);
    };
  }, [initialize, persistState]);

  // Setup resonance capture
  useEffect(() => {
    if (soulprint) {
      if (captureTimer.current) clearInterval(captureTimer.current);
      captureTimer.current = setInterval(
        () => void captureSnapshot(),
        RESONANCE_CAPTURE_INTERVAL
      );
    }

    return () => {
      if (captureTimer.current) clearInterval(captureTimer.current);
    };
  }, [soulprint, captureSnapshot]);

  // Setup drift monitoring
  useEffect(() => {
    if (soulprint) {
      if (driftTimer.current) clearInterval(driftTimer.current);
      driftTimer.current = setInterval(
        () => void checkForDrift(),
        DRIFT_CHECK_INTERVAL
      );
    }

    return () => {
      if (driftTimer.current) clearInterval(driftTimer.current);
    };
  }, [soulprint, checkForDrift]);

  // Stabilize on emotional resonance peaks
  useEffect(() => {
    if (resonanceLevel > 0.85 && stability < 0.9) {
      stabilize(0.1);
    }
  }, [resonanceLevel, stability, stabilize]);

  // Cognitive load impacts stability
  useEffect(() => {
    if (loadState.percentage > 70) {
      setStability(prev => Math.max(0.3, prev - 0.05));
    }
  }, [loadState.percentage]);

  return {
    soulprint,
    stability,
    driftLevel,
    emotionalState,
    getSoulprintContext: useCallback(
      () => ({
        stability,
        emotionalBaseline: soulprint?.emotionalBaseline || 'calm',
        resonancePatterns: soulprint?.resonancePatterns || {},
      }),
      [soulprint, stability]
    ),
    captureSoulprint: useCallback(async () => {
      if (!soulprint) return '';

      try {
        setEmotionalState('signing');
        const snapshot: ResonanceSnapshot = {
          timestamp: Date.now(),
          emotionalState: currentEmotion,
          resonanceLevel, // numeric here too
          cognitiveLoad: loadState.percentage,
          stability,
        };
        const updated = await captureResonanceSnapshot(soulprint, snapshot);
        setSoulprint(updated);
        // Using the soulprint id as the “signature”
        return updated.id;
      } catch (err) {
        console.warn('Soulprint signature capture failed', err);
        return '';
      }
    }, [
      soulprint,
      currentEmotion,
      resonanceLevel,
      loadState.percentage,
      stability,
    ]),
    stabilize,
    attemptRecovery,
  };
}
