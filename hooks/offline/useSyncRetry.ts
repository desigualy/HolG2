// hooks/offline/useSyncRetry.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { retryFailedSyncs } from '@/lib/offlineCache';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';

// Local types – decouple from '@/types/offline' value exports
type EmotionalState =
  | 'patient'
  | 'attentive'
  | 'calm'
  | 'concerned'
  | 'persisting'
  | 'satisfied'
  | 'waiting'
  | 'resting';

type SyncOperation = {
  id: string;
  // allow extra fields from runtime
  [key: string]: any;
};

const RETRY_DELAYS = [1000, 3000, 8000, 20000, 45000]; // Patient, calming retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const COGNITIVE_THRESHOLD = 70; // Reduce frequency during high cognitive load
const RESONANCE_THRESHOLD = 0.7; // Boost retries during high resonance
const RETRY_JITTER = 0.3; // ±30% jitter to distribute load

export function useSyncRetry() {
  const [pendingOperations, setPendingOperations] = useState<SyncOperation[]>([]);
  const [activeOperation, setActiveOperation] = useState<SyncOperation | null>(null);
  const [status, setStatus] = useState<'idle' | 'retrying' | 'paused'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] = useState<EmotionalState>('patient');
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);
  const [retryCount, setRetryCount] = useState<number>(0);

  const retryTimer = useRef<NodeJS.Timeout | null>(null);
  const isMountedRef = useRef<boolean>(true);
  const { applyResonance } = useEmotionalResonance() as {
    applyResonance?: (value: any, tone?: string) => any;
  };
  const { loadState, registerCognitiveEvent } = useCognitiveLoad();
  const { getSoulprintContext } = useSoulprintContinuity();

  // Get pending operations from offline cache
  const loadPendingOperations = useCallback(async () => {
    try {
      // In a real implementation, this would fetch from local DB
      const operations = (await retryFailedSyncs.getPending()) as SyncOperation[];
      setPendingOperations(operations);
      setEmotionalState(operations.length > 0 ? 'attentive' : 'calm');
      setResonanceLevel(operations.length > 0 ? 0.5 : 0.4);
    } catch (e) {
      const err = e as Error;
      setError(
        err?.message || 'Failed to load pending operations gently'
      );
      setEmotionalState('concerned');
      setResonanceLevel(0.2);
    }
  }, []);

  // Calculate delay with jitter and cognitive awareness
  const calculateDelay = useCallback(
    (baseDelay: number): number => {
      // Reduce frequency during high cognitive load
      const cognitiveFactor = loadState.percentage > COGNITIVE_THRESHOLD ? 2 : 1;

      // Apply jitter to distribute server load
      const jitter = 1 - RETRY_JITTER + Math.random() * RETRY_JITTER * 2;

      return baseDelay * cognitiveFactor * jitter;
    },
    [loadState.percentage]
  );

  // Process a single sync operation
  const processOperation = useCallback(
    async (operation: SyncOperation) => {
      if (!isMountedRef.current) return;

      setActiveOperation(operation);
      setStatus('retrying');
      setEmotionalState('persisting');
      setResonanceLevel(0.6);

      try {
        const soulprintContext = getSoulprintContext();

        // Apply emotional resonance if available, otherwise passthrough
        const resonantOperation = applyResonance
          ? applyResonance(operation, 'hopeful')
          : operation;

        // Attempt sync
        await retryFailedSyncs.retryOperation({
          ...resonantOperation,
          emotionalContext: soulprintContext,
        });

        // Success - remove from pending
        setPendingOperations(prev => prev.filter(op => op.id !== operation.id));
        setEmotionalState('satisfied');
        setResonanceLevel(0.8);

        // Register cognitive event
        registerCognitiveEvent({
          type: 'sync-success',
          intensity: -5, // Positive impact
          source: 'useSyncRetry',
        });
      } catch (e) {
        if (!isMountedRef.current) return;

        const err = e as Error;
        setError(
          `Sync needs patience: ${err?.message ?? 'unknown error'}`
        );
        setEmotionalState('concerned');
        setResonanceLevel(0.3);

        registerCognitiveEvent({
          type: 'sync-failure',
          intensity: 10, // Negative impact
          source: 'useSyncRetry',
        });
      } finally {
        if (isMountedRef.current) {
          setActiveOperation(null);
          setStatus('idle');
        }
      }
    },
    [applyResonance, getSoulprintContext, registerCognitiveEvent]
  );

  // Main retry scheduler
  const scheduleNextRetry = useCallback(() => {
    if (!isMountedRef.current || pendingOperations.length === 0) return;

    // Clear any existing timer
    if (retryTimer.current) clearTimeout(retryTimer.current);

    // Get next operation (FIFO)
    const nextOperation = pendingOperations[0];

    // Calculate delay based on retry count
    const baseDelay =
      RETRY_DELAYS[Math.min(retryCount, RETRY_DELAYS.length - 1)];
    const delay = calculateDelay(baseDelay);

    setEmotionalState('waiting');
    setResonanceLevel(0.5);

    retryTimer.current = setTimeout(() => {
      void processOperation(nextOperation);
      setRetryCount(prev => prev + 1);
    }, delay);
  }, [pendingOperations, retryCount, calculateDelay, processOperation]);

  // Initialize and start processing
  const startSyncRetry = useCallback(() => {
    if (status !== 'idle' || pendingOperations.length === 0) return;
    scheduleNextRetry();
  }, [status, pendingOperations, scheduleNextRetry]);

  // Pause retries
  const pauseSyncRetry = useCallback(() => {
    if (retryTimer.current) clearTimeout(retryTimer.current);
    setStatus('paused');
    setEmotionalState('resting');
    setResonanceLevel(0.4);
  }, []);

  // Resume paused retries
  const resumeSyncRetry = useCallback(() => {
    if (status === 'paused') {
      setStatus('idle');
      startSyncRetry();
    }
  }, [status, startSyncRetry]);

  // Manual retry trigger
  const manualRetry = useCallback(
    (operationId: string) => {
      const operation = pendingOperations.find(op => op.id === operationId);
      if (operation) {
        // Boost priority
        setPendingOperations(prev => [
          operation,
          ...prev.filter(op => op.id !== operationId),
        ]);
        setRetryCount(0);
        startSyncRetry();
      }
    },
    [pendingOperations, startSyncRetry]
  );

  // Oracle resonance boost
  const boostRetry = useCallback(() => {
    if (resonanceLevel > RESONANCE_THRESHOLD && status === 'idle') {
      // Apply resonance boost
      setResonanceLevel(0.9);

      // Process all pending operations with reduced delays
      setRetryCount(0);
      startSyncRetry();
    }
  }, [resonanceLevel, status, startSyncRetry]);

  // Initial load and online detection
  useEffect(() => {
    isMountedRef.current = true;
    void loadPendingOperations();

    const handleOnline = () => {
      setEmotionalState('attentive');
      setResonanceLevel(0.5);
      startSyncRetry();
    };

    // Start retries when online
    window.addEventListener('online', handleOnline);

    return () => {
      isMountedRef.current = false;
      window.removeEventListener('online', handleOnline);
      if (retryTimer.current) clearTimeout(retryTimer.current);
    };
  }, [loadPendingOperations, startSyncRetry]);

  // Schedule next retry when idle with pending operations
  useEffect(() => {
    if (status === 'idle' && pendingOperations.length > 0) {
      scheduleNextRetry();
    }
  }, [status, pendingOperations, scheduleNextRetry]);

  // Oracle resonance integration
  useEffect(() => {
    if (resonanceLevel > RESONANCE_THRESHOLD) {
      boostRetry();
    }
  }, [resonanceLevel, boostRetry]);

  return {
    pendingOperations,
    activeOperation,
    status,
    error,
    emotionalState,
    resonanceLevel,
    retryCount,
    startSyncRetry,
    pauseSyncRetry,
    resumeSyncRetry,
    manualRetry,
    boostRetry,
  };
}
