// hooks/offline/useTripStorage.ts
'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  saveTripOffline,
  getOfflineTrips,
  syncOfflineTrips,
  purgeSyncedTrips,
} from '@/lib/offlineCache';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import { useSyncRetry } from '@/hooks/offline/useSyncRetry';

// Local types – decoupled from '@/types/trip' value exports
type EmotionalState =
  | 'calm'
  | 'retrieving'
  | 'prepared'
  | 'preserving'
  | 'secured'
  | 'concerned'
  | 'connecting'
  | 'partially-connected'
  | 'synchronized'
  | 'composing';

type TripDraft = {
  // Drafts may not have an id yet
  savedAt?: number;
  status?: string;
  [key: string]: any;
};

type Trip = {
  id: string;
  savedAt: number;
  status: string;
  [key: string]: any;
};

const SYNC_ATTEMPT_DELAY = 3000; // Gentle 3-second delay before sync attempts
const MAX_OFFLINE_DAYS = 30; // Maximum days to keep offline trips
const COGNITIVE_THRESHOLD = 70; // Simplify UI during high cognitive load
const RESONANCE_THRESHOLD = 0.7; // Boost sync during high resonance

export function useTripStorage() {
  const [offlineTrips, setOfflineTrips] = useState<Trip[]>([]);
  const [draftTrip, setDraftTrip] = useState<TripDraft | null>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>('calm');
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);

  const isInitialized = useRef<boolean>(false);

  // Make emotional hook shape-safe and optional
  const emotional = useEmotionalResonance() as {
    applyResonance?: (value: any, tone?: string) => any;
  };
  const { applyResonance } = emotional;

  const { loadState, registerCognitiveEvent } = useCognitiveLoad();
  const { getSoulprintContext } = useSoulprintContinuity();
  const { startSyncRetry } = useSyncRetry();

  // Load offline trips on mount
  const loadOfflineTrips = useCallback(async () => {
    try {
      setEmotionalState('retrieving');
      setResonanceLevel(0.5);

      const trips = (await getOfflineTrips()) as Trip[];

      const validTrips = trips.filter(
        trip =>
          Date.now() - trip.savedAt <
          MAX_OFFLINE_DAYS * 86400000
      );

      // Purge expired trips
      if (trips.length !== validTrips.length) {
        const expired = trips.filter(t => !validTrips.includes(t));
        if (expired.length > 0) {
          await purgeSyncedTrips(expired);
        }
      }

      setOfflineTrips(validTrips);
      setEmotionalState(
        validTrips.length > 0 ? 'prepared' : 'calm'
      );
      setResonanceLevel(
        validTrips.length > 0 ? 0.6 : 0.4
      );
    } catch (e) {
      const err = e as Error;
      setError(
        err?.message ||
          "Couldn't gently retrieve your offline journeys"
      );
      setEmotionalState('concerned');
      setResonanceLevel(0.2);
    }
  }, []);

  // Save trip to offline storage
  const saveTrip = useCallback(
    async (trip: TripDraft) => {
      try {
        setEmotionalState('preserving');
        setResonanceLevel(0.6);

        const soulprintContext = getSoulprintContext();

        // Apply emotional resonance if available
        const resonantTrip = applyResonance
          ? applyResonance(trip, 'hopeful')
          : trip;

        const savedAt = Date.now();

        // Save offline
        await saveTripOffline({
          ...resonantTrip,
          emotionalContext: soulprintContext,
          savedAt,
          lastSyncAttempt: 0,
        });

        // Update local state
        setOfflineTrips(prev => [
          ...prev,
          {
            ...resonantTrip,
            id: `offline_${savedAt}`,
            status: 'draft',
            savedAt,
          } as Trip,
        ]);

        setEmotionalState('secured');
        setResonanceLevel(0.7);

        // Register cognitive event
        registerCognitiveEvent({
          type: 'trip-saved-offline',
          intensity: -5, // Positive impact
          source: 'useTripStorage',
        });

        return true;
      } catch (e) {
        const err = e as Error;
        setError(
          err?.message ||
            "Couldn't safely store this journey offline"
        );
        setEmotionalState('concerned');
        setResonanceLevel(0.2);
        return false;
      }
    },
    [applyResonance, getSoulprintContext, registerCognitiveEvent]
  );

  // Sync offline trips when online
  const syncTrips = useCallback(async () => {
    if (offlineTrips.length === 0 || syncing) return;

    try {
      setSyncing(true);
      setEmotionalState('connecting');
      setResonanceLevel(0.65);

      const soulprintContext = getSoulprintContext();

      const syncPromises = offlineTrips.map(trip =>
        syncOfflineTrips(trip, soulprintContext)
      );

      const results = await Promise.allSettled(syncPromises);

      const syncedTrips: Trip[] = [];
      const failedTrips: Trip[] = [];

      results.forEach((result, index) => {
        if (result.status === 'fulfilled') {
          syncedTrips.push(result.value as Trip);
        } else {
          failedTrips.push(offlineTrips[index]);
        }
      });

      // Update state
      setOfflineTrips(failedTrips);

      // Purge synced trips from storage
      if (syncedTrips.length > 0) {
        await purgeSyncedTrips(syncedTrips);
      }

      // Handle emotional state
      if (failedTrips.length > 0) {
        setEmotionalState('partially-connected');
        setResonanceLevel(0.5);
        setError(
          `${failedTrips.length} journeys need patience`
        );

        // Register for retry
        startSyncRetry();
      } else {
        setEmotionalState('synchronized');
        setResonanceLevel(0.8);
      }
    } catch (e) {
      const err = e as Error;
      setError(
        err?.message ||
          'Synchronization needs gentle retrying'
      );
      setEmotionalState('concerned');
      setResonanceLevel(0.3);

      // Register all trips for retry
      startSyncRetry();
    } finally {
      setSyncing(false);
    }
  }, [offlineTrips, syncing, getSoulprintContext, startSyncRetry]);

  // Start draft trip
  const startDraft = useCallback((tripData: TripDraft) => {
    setDraftTrip({
      ...tripData,
      savedAt: Date.now(),
      status: 'draft',
    });
    setEmotionalState('composing');
    setResonanceLevel(0.55);
  }, []);

  // Save draft to offline storage
  const saveDraft = useCallback(async () => {
    if (!draftTrip) return false;

    const success = await saveTrip(draftTrip);
    if (success) {
      setDraftTrip(null);
    }
    return success;
  }, [draftTrip, saveTrip]);

  // Discard draft
  const discardDraft = useCallback(() => {
    setDraftTrip(null);
    setEmotionalState('calm');
    setResonanceLevel(0.4);
  }, []);

  // Oracle resonance boost for sync
  const boostSync = useCallback(() => {
    if (resonanceLevel > RESONANCE_THRESHOLD && !syncing) {
      setResonanceLevel(0.9);
      void syncTrips();
    }
  }, [resonanceLevel, syncing, syncTrips]);

  // Initialize on mount
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      void loadOfflineTrips();
    }
  }, [loadOfflineTrips]);

  // Auto-sync when coming online
  useEffect(() => {
    const handleOnline = () => {
      if (offlineTrips.length > 0) {
        // Gentle delay before syncing
        setTimeout(() => {
          void syncTrips();
        }, SYNC_ATTEMPT_DELAY);
      }
    };

    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [offlineTrips, syncTrips]);

  // Sync when new trips are added
  useEffect(() => {
    if (offlineTrips.length > 0 && typeof navigator !== 'undefined' && navigator.onLine) {
      const timer = setTimeout(() => {
        void syncTrips();
      }, SYNC_ATTEMPT_DELAY);
      return () => clearTimeout(timer);
    }
  }, [offlineTrips, syncTrips]);

  // Cognitive load protection
  useEffect(() => {
    if (loadState.percentage > COGNITIVE_THRESHOLD && draftTrip) {
      // Auto-save drafts during high cognitive load
      void saveDraft();
    }
  }, [loadState.percentage, draftTrip, saveDraft]);

  return {
    offlineTrips,
    draftTrip,
    syncing,
    error,
    emotionalState,
    resonanceLevel,
    saveTrip,
    syncTrips,
    startDraft,
    saveDraft,
    discardDraft,
    boostSync,
  };
}
