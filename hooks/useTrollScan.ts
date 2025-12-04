// hooks/useTrollScan.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useSession } from '@/context/SessionContext';
import { useEmotionalResonanceContext } from '@/context/EmotionalResonanceContext';
import { useDogsBodContext } from '@/context/DogsBodContext';
import scanForTrolls from '@/agents/Troll';

// Replacement for missing neurodiverseTime()
// Higher stress (lower resonance) → longer delay
function computeNeurodiverseDelay(
  resonance: number,
  minDelay: number,
  maxDelay: number
): number {
  const r = Math.min(Math.max(resonance ?? 0.5, 0), 1);
  const inverted = 1 - r;
  return Math.round(minDelay + (maxDelay - minDelay) * inverted);
}

// Local types – kept loose so we don't fight the agent implementation
export type TrollScanConfig = {
  forumId: string;
  limit?: number;
  includeHistory?: boolean;
  [key: string]: any;
};

export type TrollScanResult = {
  id: string;
  threatLevel: number | string;
  reason?: string;
  [key: string]: any;
};

// Local error normaliser so we don't depend on emotionalTruncate signatures
function normalizeError(err: unknown): { userMessage: string; code?: string } {
  let userMessage = 'Something went wrong while running the troll scan.';
  let code: string | undefined;

  if (err && typeof err === 'object') {
    const anyErr = err as any;
    if (typeof anyErr.userMessage === 'string') {
      userMessage = anyErr.userMessage;
    } else if (typeof anyErr.message === 'string') {
      userMessage = anyErr.message;
    }
    if (typeof anyErr.code === 'string') {
      code = anyErr.code;
    } else if (typeof anyErr.name === 'string') {
      code = anyErr.name;
    }
  }

  return { userMessage, code };
}

// Minimum resonance thresholds for troll scanning
const MIN_RESONANCE_FOR_SCAN = 0.45;
const MIN_RESONANCE_FOR_CONTAINMENT = 0.6;
const MAX_SCAN_DURATION = 15000; // 15 seconds max per scan
const RETRY_DELAYS = [2000, 5000, 10000]; // Resonance-scaled retry delays
const MAX_RETRIES = 3;

export const useTrollScan = () => {
  // Session context – default hook, loosened via any
  const rawSession = useSession() as any;
  const soulprint: string | undefined = rawSession?.soulprint;
  const sessionToken: string | undefined = rawSession?.sessionToken;

  // Emotional resonance – default hook, loosened via any
  const resonanceContext = useEmotionalResonanceContext() as any;
  const currentResonance: number =
    typeof resonanceContext?.currentResonance === 'number'
      ? resonanceContext.currentResonance
      : 0.5;

  const registerHealEvent: (event: string, payload?: any) => void =
    typeof resonanceContext?.registerHealEvent === 'function'
      ? resonanceContext.registerHealEvent
      : () => {};

  // DogsBod context – guard queueTask (type doesn't expose it)
  const dogsBod = useDogsBodContext() as any;
  const queueTask: ((task: {
    type: string;
    payload: any;
    meta?: any;
  }) => void) | undefined =
    typeof dogsBod?.queueTask === 'function' ? dogsBod.queueTask : undefined;

  const [scanStatus, setScanStatus] = useState<
    'idle' | 'scanning' | 'containing' | 'completed' | 'error'
  >('idle');
  const [scanResults, setScanResults] = useState<TrollScanResult[] | null>(null);
  const [containmentStatus, setContainmentStatus] = useState<
    Record<string, 'pending' | 'contained' | 'failed'>
  >({});
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);

  const scanTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const retryCountRef = useRef(0);
  const currentConfigRef = useRef<TrollScanConfig | null>(null);

  // Reset error when emotional state improves significantly
  useEffect(() => {
    if (error && currentResonance > 0.75) {
      setError(null);
    }
  }, [error, currentResonance]);

  // Core scan function
  const performScan = useCallback(
    async (config: TrollScanConfig) => {
      if (!soulprint || scanStatus === 'scanning') return;

      // Check resonance threshold
      if (currentResonance < MIN_RESONANCE_FOR_SCAN) {
        setError('System needs a calmer state for protection scans');
        registerHealEvent('low_resonance_scan_block', {
          required: MIN_RESONANCE_FOR_SCAN,
          current: currentResonance,
        });
        return;
      }

      setScanStatus('scanning');
      setScanResults(null);
      setError(null);
      setProgress(0);
      currentConfigRef.current = config;
      retryCountRef.current = 0;

      try {
        // Apply resonance-based delay before scanning
        const delay = computeNeurodiverseDelay(
          currentResonance,
          300,
          1200
        );
        await new Promise(resolve => setTimeout(resolve, delay));

        // Set timeout for maximum scan duration
        scanTimeoutRef.current = setTimeout(() => {
          setScanStatus('error');
          setError('Scan timed out - protection systems overloaded');
          registerHealEvent('troll_scan_timeout', {
            forumId: config.forumId,
            duration: MAX_SCAN_DURATION,
          });
        }, MAX_SCAN_DURATION);

        // Execute scan with progress updates
        const results: TrollScanResult[] = await (scanForTrolls as any)({
          ...config,
          soulprint,
          sessionToken,
          onProgress: (p: number) => setProgress(Math.floor(p * 100)),
        });

        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
        }

        setScanResults(results);
        setScanStatus('completed');

        // Register emotional event
        registerHealEvent('troll_scan_completed', {
          forumId: config.forumId,
          trollsFound: results.length,
          resonance: currentResonance,
        });
      } catch (err: unknown) {
        if (scanTimeoutRef.current) {
          clearTimeout(scanTimeoutRef.current);
        }

        const handledError = normalizeError(err);
        setError(handledError.userMessage);
        setScanStatus('error');
        registerHealEvent('troll_scan_failed', {
          forumId: config.forumId,
          errorCode: handledError.code,
          resonance: currentResonance,
        });

        if (retryCountRef.current < MAX_RETRIES) {
          const baseDelay =
            RETRY_DELAYS[
              Math.min(retryCountRef.current, RETRY_DELAYS.length - 1)
            ];
          const retryDelay =
            Number(baseDelay) * (1 + (1 - currentResonance)); // Longer delay when stressed

          retryCountRef.current += 1;

          setTimeout(() => {
            void performScan(config);
          }, retryDelay);
        } else {
          // Fallback to DogsBod-i background scanning
          if (queueTask) {
            try {
              queueTask({
                type: 'troll_scan',
                payload: config,
                meta: { soulprint },
              });
            } catch (fallbackErr) {
              console.warn(
                '[DogsBod-i] queueTask failed for troll_scan',
                fallbackErr
              );
            }
          } else {
            console.debug(
              '[DogsBod-i] queueTask not available; cannot enqueue troll_scan'
            );
          }
        }
      }
    },
    [soulprint, sessionToken, currentResonance, scanStatus, registerHealEvent, queueTask]
  );

  // Initiate troll containment
  const containTroll = useCallback(
    async (trollId: string) => {
      if (!soulprint || !sessionToken || !scanResults) return;

      // Check resonance threshold for containment
      if (currentResonance < MIN_RESONANCE_FOR_CONTAINMENT) {
        setError('System resonance too low for containment protocols');
        registerHealEvent('low_resonance_containment_block', {
          required: MIN_RESONANCE_FOR_CONTAINMENT,
          current: currentResonance,
        });
        return;
      }

      setScanStatus('containing');
      setContainmentStatus(prev => ({ ...prev, [trollId]: 'pending' }));

      try {
        // Apply resonance-based delay before containment
        const delay = computeNeurodiverseDelay(
          currentResonance,
          500,
          2000
        );
        await new Promise(resolve => setTimeout(resolve, delay));

        const troll = scanResults.find(t => t.id === trollId);
        if (!troll) {
          throw new Error('Troll not found in scan results');
        }

        // This would call the actual containment API
        await fetch('/api/troll/contain', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${sessionToken}`,
            'X-Soulprint': soulprint,
          },
          body: JSON.stringify({ trollId, resonance: currentResonance }),
        });

        setContainmentStatus(prev => ({ ...prev, [trollId]: 'contained' }));

        // Register emotional event
        registerHealEvent('troll_contained', {
          trollId,
          resonance: currentResonance,
          threatLevel: troll.threatLevel,
        });
      } catch (err: unknown) {
        const handledError = normalizeError(err);
        setError(handledError.userMessage);
        setContainmentStatus(prev => ({ ...prev, [trollId]: 'failed' }));
        registerHealEvent('troll_containment_failed', {
          trollId,
          errorCode: handledError.code,
          resonance: currentResonance,
        });
      } finally {
        setScanStatus('completed');
      }
    },
    [soulprint, sessionToken, scanResults, currentResonance, registerHealEvent]
  );

  // Batch containment
  const containAllTrolls = useCallback(async () => {
    if (!soulprint || !sessionToken || !scanResults || scanResults.length === 0) return;

    setScanStatus('containing');
    const newStatus: Record<string, 'pending'> = {};

    scanResults.forEach(troll => {
      newStatus[troll.id] = 'pending';
    });

    setContainmentStatus(newStatus);

    try {
      // Apply resonance-based delay before batch containment
      const delay = computeNeurodiverseDelay(
        currentResonance,
        1000,
        5000
      );
      await new Promise(resolve => setTimeout(resolve, delay));

      // This would call the batch containment API
      await fetch('/api/troll/contain/batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
          'X-Soulprint': soulprint,
        },
        body: JSON.stringify({
          trollIds: scanResults.map(t => t.id),
          resonance: currentResonance,
        }),
      });

      const successStatus: Record<string, 'contained'> = {};
      scanResults.forEach(troll => {
        successStatus[troll.id] = 'contained';
      });

      setContainmentStatus(successStatus);

      // Register emotional event
      registerHealEvent('troll_batch_contained', {
        count: scanResults.length,
        resonance: currentResonance,
      });
    } catch (err: unknown) {
      const handledError = normalizeError(err);
      setError(handledError.userMessage);

      const failedStatus: Record<string, 'failed'> = {};
      scanResults.forEach(troll => {
        failedStatus[troll.id] = 'failed';
      });

      setContainmentStatus(failedStatus);
      registerHealEvent('troll_batch_containment_failed', {
        errorCode: handledError.code,
        resonance: currentResonance,
      });
    } finally {
      setScanStatus('completed');
    }
  }, [soulprint, sessionToken, scanResults, currentResonance, registerHealEvent]);

  // Start a new scan
  const startScan = useCallback(
    (config: TrollScanConfig) => {
      void performScan(config);
    },
    [performScan]
  );

  // Reset scan state
  const resetScan = useCallback(() => {
    if (scanTimeoutRef.current) {
      clearTimeout(scanTimeoutRef.current);
    }

    setScanStatus('idle');
    setScanResults(null);
    setContainmentStatus({});
    setError(null);
    setProgress(0);
    retryCountRef.current = 0;
    currentConfigRef.current = null;

    registerHealEvent('troll_scan_reset', { resonance: currentResonance });
  }, [registerHealEvent, currentResonance]);

  // Retry last scan when resonance improves
  useEffect(() => {
    if (error && currentResonance > MIN_RESONANCE_FOR_SCAN + 0.2) {
      if (currentConfigRef.current) {
        void performScan(currentConfigRef.current);
      }
    }
  }, [error, currentResonance, performScan]);

  return {
    scanStatus,
    scanResults,
    containmentStatus,
    progress,
    error,
    startScan,
    containTroll,
    containAllTrolls,
    resetScan,
    resonanceState: currentResonance,
    canScan: currentResonance >= MIN_RESONANCE_FOR_SCAN,
    canContain: currentResonance >= MIN_RESONANCE_FOR_CONTAINMENT,
  };
};
