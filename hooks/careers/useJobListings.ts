// hooks/careers/useJobListings.ts
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";

const RETRY_DELAYS = [800, 2500, 6000]; // Gentle, calming retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const RESULTS_TRANSITION_DELAY = 300; // Soft fade-in for results

// Local type definitions so we don't fight whatever is in '@/types/careers'
export type JobListing = {
  id: string;
  title: string;
  location?: string;
  company?: string;
  categories?: string[];
  tags?: string[];
  [key: string]: any;
};

export type JobFilters = {
  query?: string;
  location?: string;
  categories?: string[];
  [key: string]: any;
};

export type EmotionalState =
  | "browsing"
  | "reflective"
  | "hopeful"
  | "searching"
  | "concerned"
  | "discovering"
  | "refreshing";

// Local fetch wrapper instead of missing lib export
async function fetchJobListingsApi(
  filters: JobFilters,
  options?: { emotionalContext?: unknown; signal?: AbortSignal }
): Promise<JobListing[]> {
  const response = await fetch("/api/careers/job-listings", {
    method: "POST",
    signal: options?.signal,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      filters,
      emotionalContext: options?.emotionalContext,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Job listings fetch failed: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as { listings?: JobListing[] };

  return Array.isArray(data.listings) ? data.listings : [];
}

export function useJobListings(initialFilters: JobFilters = {}) {
  const [listings, setListings] = useState<JobListing[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("browsing");
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);
  const [filters, setFilters] = useState<JobFilters>(initialFilters);
  const [hasResults, setHasResults] = useState<boolean>(false);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);
  const transitionTimer = useRef<NodeJS.Timeout | null>(null);

  // Make emotional hook soft/optional; only use applyResonance if it exists
  const emotional = useEmotionalResonance() as
    | {
        applyResonance?: (value: any, mode?: string) => any;
      }
    | undefined;

  const soulprintContinuity = useSoulprintContinuity() ?? {
    getSoulprintContext: () => undefined,
  };
  const { getSoulprintContext } = soulprintContinuity;

  const getGentleError = useCallback((err: unknown): string => {
    const e =
      err instanceof Error
        ? err
        : new Error(String(err ?? "Unknown error"));

    const msg = e.message || "";

    if (msg.includes("404")) {
      return "No paths found yet. New journeys appear daily.";
    }
    if (msg.includes("timeout")) {
      return "Wisdom takes time. We're still looking...";
    }
    if (msg.includes("50")) {
      return "Our career garden is resting. Try again gently.";
    }
    return "Something needs our attention. Would you like to adjust your search?";
  }, []);

  const mapListingsToEmotion = useCallback(
    (results: JobListing[] | null): EmotionalState => {
      if (!results) return "browsing";
      if (results.length === 0) return "reflective";
      return "hopeful";
    },
    []
  );

  const fetchListings = useCallback(async () => {
    // Clear previous state
    abortController.current?.abort();
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);
    setEmotionalState("searching");
    setResonanceLevel(0.6);
    retryCount.current = 0;

    const doFetch = async () => {
      const soulprintContext = getSoulprintContext?.();

      const rawListings = await fetchJobListingsApi(filters, {
        emotionalContext: soulprintContext,
        signal: abortController.current?.signal,
      });

      // Apply emotional resonance to each listing (if available)
      const resonantListings: JobListing[] = emotional?.applyResonance
        ? rawListings.map((listing: JobListing) =>
            emotional.applyResonance!(listing, "calm")
          )
        : rawListings;

      // Gentle results transition
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
      setListings(null);

      transitionTimer.current = setTimeout(() => {
        setListings(resonantListings);
        const newEmotion = mapListingsToEmotion(resonantListings);
        setEmotionalState(newEmotion);
        setResonanceLevel(newEmotion === "hopeful" ? 0.8 : 0.4);
        setHasResults(resonantListings.length > 0);
      }, RESULTS_TRANSITION_DELAY);
    };

    try {
      await doFetch();
    } catch (err) {
      const isAbort =
        err instanceof DOMException && err.name === "AbortError";
      // Some environments may throw plain objects
      const anyErr = err as { name?: string };

      if (isAbort || anyErr?.name === "AbortError") {
        return;
      }

      const gentleError = getGentleError(err);
      setError(gentleError);
      setEmotionalState("concerned");
      setResonanceLevel(0.2);
      setListings(null);

      // Patient retry logic
      if (retryCount.current < MAX_RETRIES) {
        const delay = RETRY_DELAYS[retryCount.current];
        retryCount.current += 1;

        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchListings();
      }
    } finally {
      setLoading(false);
    }
  }, [filters, emotional, getGentleError, getSoulprintContext, mapListingsToEmotion]);

  // Initial fetch and filter changes
  useEffect(() => {
    fetchListings();
    return () => {
      abortController.current?.abort();
      if (transitionTimer.current) clearTimeout(transitionTimer.current);
    };
  }, [fetchListings]);

  // Calm filter updates
  const updateFilters = useCallback((newFilters: Partial<JobFilters>) => {
    setFilters((prev: JobFilters) => {
      const updated: JobFilters = { ...prev, ...newFilters };

      // Detect significant changes
      const isNewSearch =
        newFilters.query !== prev.query ||
        newFilters.location !== prev.location ||
        JSON.stringify(newFilters.categories) !==
          JSON.stringify(prev.categories);

      if (isNewSearch) {
        setEmotionalState("discovering");
        setResonanceLevel(0.7);
      }

      return updated;
    });
  }, []);

  // Voice-command compatible refresh
  const refreshListings = useCallback(() => {
    setEmotionalState("refreshing");
    setResonanceLevel(0.65);
    fetchListings();
  }, [fetchListings]);

  return {
    listings,
    loading,
    error,
    emotionalState,
    resonanceLevel,
    filters,
    hasResults,
    updateFilters,
    refreshListings,
  };
}
