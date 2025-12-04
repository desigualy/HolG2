// hooks/bladebook/useEntrySubmit.ts
"use client";

import { useState, useCallback, useRef } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";
import type { BladebookEntry } from "@/lib/bladebook";

const RETRY_DELAYS = [500, 1500, 4000]; // Gentle retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const SUCCESS_TIMEOUT = 3000; // Time before resetting success state

// Local emotional state type for this hook
type EmotionalState =
  | "idle"
  | "composing"
  | "celebrating"
  | "calm"
  | "concerned";

// Payload type for new entries
type NewEntryPayload = Omit<BladebookEntry, "id" | "timestamp">;

export function useEntrySubmit() {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("idle");
  const [resonanceLevel, setResonanceLevel] = useState<number>(0);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);
  const successTimer = useRef<NodeJS.Timeout | null>(null);

  // Make emotional hook soft / optional to avoid type fights
  const emotional = useEmotionalResonance();
  const emotionalEntry = emotional as unknown as
    | {
        applyResonance?: (
          entry: NewEntryPayload,
          mode?: string
        ) => NewEntryPayload;
      }
    | undefined;

  const soulprintContinuity = useSoulprintContinuity() ?? {
    getSoulprintContext: () => undefined,
  };
  const { getSoulprintContext } = soulprintContinuity;

  const resetState = useCallback(() => {
    setSuccess(false);
    setError(null);
    setEmotionalState("idle");
    setResonanceLevel(0);
    retryCount.current = 0;
    if (successTimer.current) clearTimeout(successTimer.current);
  }, []);

  const handleSuccess = useCallback(() => {
    setSuccess(true);
    setEmotionalState("celebrating");
    setResonanceLevel(0.8);

    // Calmly return to neutral state
    successTimer.current = setTimeout(() => {
      setEmotionalState("calm");
      setResonanceLevel(0.3);
    }, SUCCESS_TIMEOUT);
  }, []);

  const getGentleError = useCallback((err: unknown): string => {
    const e =
      err instanceof Error
        ? err
        : new Error(String(err ?? "Unknown error"));

    const msg = e.message || "";

    if (msg.includes("timeout")) {
      return "Time gently passed. Would you like to try again?";
    }
    if (msg.includes("400")) {
      return "Let's softly adjust your entry and try again.";
    }
    if (msg.includes("50")) {
      return "Our journal is resting. Try again when you feel ready.";
    }
    return "Something needs our patience. Would you like to try?";
  }, []);

  const submitEntry = useCallback(
    async (entryData: NewEntryPayload) => {
      resetState();
      abortController.current?.abort();
      abortController.current = new AbortController();
      setSubmitting(true);
      setEmotionalState("composing");
      setResonanceLevel(0.5);

      const doSubmit = async () => {
        const soulprintContext = getSoulprintContext?.();

        // Apply resonance if the hook exposes it, otherwise pass through
        const resonantEntry: NewEntryPayload = emotionalEntry?.applyResonance
          ? emotionalEntry.applyResonance(entryData, "hopeful")
          : entryData;

        // Generic API-based submit – decoupled from missing lib export
        const response = await fetch("/api/bladebook/entries", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          signal: abortController.current?.signal,
          body: JSON.stringify({
            ...resonantEntry,
            emotionalContext: soulprintContext,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Bladebook submit failed: ${response.status} ${response.statusText}`
          );
        }
      };

      try {
        await doSubmit();
        handleSuccess();
      } catch (err) {
        // Abort is not a "real" error
        if (
          err instanceof DOMException &&
          err.name === "AbortError"
        ) {
          return;
        }

        const gentleError = getGentleError(err);
        setError(gentleError);
        setEmotionalState("concerned");
        setResonanceLevel(0.1);

        // Patient retry logic
        if (retryCount.current < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount.current];
          retryCount.current += 1;

          await new Promise((resolve) =>
            setTimeout(resolve, delay)
          );
          return submitEntry(entryData);
        }
      } finally {
        setSubmitting(false);
      }
    },
    [emotionalEntry, getSoulprintContext, getGentleError, handleSuccess, resetState]
  );

  const cancelSubmission = useCallback(() => {
    abortController.current?.abort();
    setEmotionalState("calm");
    setResonanceLevel(0.2);
    setSubmitting(false);
    setError(null);
  }, []);

  return {
    submitEntry,
    cancelSubmission,
    resetState,
    submitting,
    success,
    error,
    emotionalState,
    resonanceLevel,
  };
}
