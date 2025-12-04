// hooks/bladebook/useBladebook.ts
"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BladebookEntry,
  createBladebookEntry,
  getBladebookEntries,
  syncBladebookEntries,
  generateEmotionalSummary,
} from "@/lib/bladebook";
import { useSession } from "@/context/SessionContext";
import { useVoiceProcessing } from "@/hooks/voice/useVoiceProcessing";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useOfflineStatus } from "@/hooks/offline/useOfflineStatus";

export const useBladebook = () => {
  const [entries, setEntries] = useState<BladebookEntry[]>([]);
  const [summary, setSummary] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Session – keep loosely typed to avoid fighting SessionContextType
  const session = useSession() as {
    emotionalState?: unknown;
  } | null;
  const emotionalState = session?.emotionalState;

  // Voice processing – cast to any so we can use richer fields if present
  const voice = useVoiceProcessing() as any;
  const {
    startRecording,
    stopRecording,
    transcript,
    audioUrl,
  }: {
    startRecording?: () => void;
    stopRecording?: () => void;
    transcript?: string;
    audioUrl?: string;
  } = voice ?? {};

  // Emotional resonance – we only care about a numeric "currentResonance"
  const { currentResonance = 0 } =
    (useEmotionalResonance() as {
      currentResonance?: number;
    }) ?? {};

  const { isOffline } = useOfflineStatus();

  // Load entries on mount
  useEffect(() => {
    void loadEntries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadEntries = useCallback(async () => {
    setIsLoading(true);
    try {
      const loadedEntries = await getBladebookEntries();
      setEntries(loadedEntries);

      // Generate summary only when resonance is stable enough
      if (currentResonance > 0.5 && loadedEntries.length > 0) {
        const emotionalSummary = await generateEmotionalSummary(loadedEntries);
        setSummary(emotionalSummary);
      }
    } catch (error) {
      console.error("Failed to load Bladebook entries", error);
    } finally {
      setIsLoading(false);
    }
  }, [currentResonance]);

  // Handle voice transcription -> auto-create entry
  useEffect(() => {
    if (!transcript) return;
    void handleCreateEntry(transcript, { voiceNote: audioUrl });
  }, [transcript, audioUrl]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreateEntry = useCallback(
    async (content: string, options?: { voiceNote?: string }) => {
      try {
        const newEntry = await createBladebookEntry(
          content,
          emotionalState,
          options
        );
        setEntries((prev) => [...prev, newEntry]);
        return newEntry;
      } catch (error) {
        console.error("Bladebook entry creation failed", error);
        throw error;
      }
    },
    [emotionalState]
  );

  const handleSync = useCallback(async () => {
    if (isOffline) return;

    setIsSyncing(true);
    try {
      await syncBladebookEntries();
      await loadEntries(); // Refresh with synced data
    } catch (error) {
      console.error("Bladebook sync failed", error);
    } finally {
      setIsSyncing(false);
    }
  }, [isOffline, loadEntries]);

  const startVoiceEntry = useCallback(() => {
    startRecording?.();
  }, [startRecording]);

  const stopVoiceEntry = useCallback(() => {
    stopRecording?.();
  }, [stopRecording]);

  return {
    entries,
    summary,
    isLoading,
    isSyncing,
    createEntry: handleCreateEntry,
    syncEntries: handleSync,
    startVoiceEntry,
    stopVoiceEntry,
    currentResonance,
  };
};

export default useBladebook;
