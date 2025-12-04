// hooks/bladebook/useEntryFetch.ts
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { getBladebookEntries } from "@/lib/bladebook";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";
import type { BladebookEntry } from "@/lib/bladebook";

const RETRY_DELAYS = [1000, 3000, 8000]; // Calm, patient retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;

// Local lightweight types for this hook
export interface EntryFetchParams {
  page?: number;
  limit?: number;
  filters?: Record<string, unknown>;
  sort?: Record<string, "asc" | "desc">;
}

type EmotionalState =
  | "calm"
  | "anticipating"
  | "refreshing"
  | "frustrated"
  | "concerned";

export function useEntryFetch(initialParams: EntryFetchParams = {}) {
  const [entries, setEntries] = useState<BladebookEntry[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<Error | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [params, setParams] = useState<EntryFetchParams>(initialParams);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("calm");

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);

  // Emotional + soulprint hooks – keep loose so we don't fight their internal types
  const emotional = useEmotionalResonance();
  const emotionalEntry = emotional as unknown as
    | {
        applyResonance?: (
          entry: BladebookEntry,
          mode?: string
        ) => BladebookEntry;
      }
    | undefined;

  const { getSoulprintContext } =
    useSoulprintContinuity() ?? { getSoulprintContext: () => undefined };

  const executeFetch = useCallback(async () => {
    // Clear previous state
    abortController.current?.abort();
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);
    retryCount.current = 0;

    const runOnce = async () => {
      try {
        const soulprintContext = getSoulprintContext?.();

        // getBladebookEntries may or may not accept params; treat flexibly
        const rawResult = await (getBladebookEntries as any)({
          ...(params || {}),
          emotionalContext: soulprintContext,
          signal: abortController.current?.signal,
        });

        // Handle both shapes: array or { entries, total }
        let fetchedEntries: BladebookEntry[] = [];
        let fetchedTotal = 0;

        if (Array.isArray(rawResult)) {
          fetchedEntries = rawResult;
          fetchedTotal = rawResult.length;
        } else if (rawResult && typeof rawResult === "object") {
          const obj = rawResult as {
            entries?: BladebookEntry[];
            total?: number;
          };
          fetchedEntries = obj.entries ?? [];
          fetchedTotal = obj.total ?? fetchedEntries.length;
        }

        // Apply emotional resonance to results if hook exposes it
        const resonantEntries = emotionalEntry?.applyResonance
          ? fetchedEntries.map((entry: BladebookEntry) =>
              emotionalEntry.applyResonance!(entry, "calm")
            )
          : fetchedEntries;

        setEntries(resonantEntries);
        setTotal(fetchedTotal);
        setEmotionalState("calm");
      } catch (err) {
        // Handle abort cleanly
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }

        const anyErr = err as any;

        const emotionalResponse: EmotionalState =
          anyErr?.isAxiosError && anyErr.response?.status >= 500
            ? "concerned"
            : "frustrated";

        setEmotionalState(emotionalResponse);

        const asError =
          anyErr instanceof Error
            ? anyErr
            : new Error(String(anyErr ?? "Unknown error"));
        setError(asError);

        throw asError;
      } finally {
        setLoading(false);
      }
    };

    // Retry wrapper with backoff
    let lastError: Error | null = null;

    while (retryCount.current < MAX_RETRIES) {
      try {
        await runOnce();
        return;
      } catch (err) {
        lastError = err as Error;
        const delay = RETRY_DELAYS[retryCount.current];
        retryCount.current += 1;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    if (lastError) {
      // Final failure after retries
      setError(lastError);
    }
  }, [params, getSoulprintContext, emotionalEntry]);

  // Emotional state-aware fetch
  useEffect(() => {
    void executeFetch();

    return () => {
      abortController.current?.abort();
    };
  }, [executeFetch]);

  // Calm parameter updates (debounced-ish)
  const updateParams = useCallback(
    (newParams: Partial<EntryFetchParams>) => {
      setParams((prev: EntryFetchParams) => {
        const updated: EntryFetchParams = { ...prev, ...newParams };

        const isSignificantChange =
          newParams.page !== prev.page ||
          newParams.limit !== prev.limit ||
          JSON.stringify(newParams.filters) !==
            JSON.stringify(prev.filters) ||
          JSON.stringify(newParams.sort) !==
            JSON.stringify(prev.sort);

        if (isSignificantChange) {
          setEmotionalState("anticipating");
        }

        return updated;
      });
    },
    []
  );

  // Voice-command compatible refresh
  const refresh = useCallback(() => {
    setEmotionalState("refreshing");
    void executeFetch();
  }, [executeFetch]);

  // Neurodiversity consideration: reduce cognitive load during errors
  const getGentleError = useCallback((): string | null => {
    if (!error) return null;

    const msg = error.message || "";

    const messages = {
      network: "Connection took too long. Let's try again gently.",
      server: "Our journal is resting. Try again in a moment.",
      default:
        "Something needs our patience. Would you like to try again?",
    };

    if (msg.toLowerCase().includes("timeout")) {
      return messages.network;
    }

    if (msg.toLowerCase().includes("server")) {
      return messages.server;
    }

    return messages.default;
  }, [error]);

  return {
    entries,
    loading,
    error: getGentleError(),
    emotionalState,
    total,
    params,
    refresh,
    updateParams,
  };
}
