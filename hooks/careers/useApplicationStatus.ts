// hooks/careers/useApplicationStatus.ts
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";

const STATUS_REFRESH_INTERVAL = 30000; // Gentle 30-second check-ins
const RETRY_DELAYS = [1000, 5000, 15000]; // Patient, calming retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const CELEBRATION_DURATION = 5000; // 5-second celebration for positive updates

// Local copies of the types so we don't fight whatever is in '@/types/careers'
export type ApplicationStatus =
  | "unknown"
  | "approved"
  | "rejected"
  | "under_review"
  | "assessment"
  | "interview";

export type EmotionalState =
  | "waiting"
  | "celebrating"
  | "reflective"
  | "hopeful"
  | "focused"
  | "preparing"
  | "concerned"
  | "checking";

// Local fetch wrapper instead of missing lib export
async function fetchApplicationStatusApi(
  applicationId: string,
  options?: {
    emotionalContext?: unknown;
    signal?: AbortSignal;
  }
): Promise<{ status: ApplicationStatus }> {
  const response = await fetch("/api/careers/application-status", {
    method: "POST",
    signal: options?.signal,
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      applicationId,
      emotionalContext: options?.emotionalContext,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `Application status fetch failed: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as { status?: string };

  // Basic sanity guard
  const rawStatus = (data.status ?? "unknown") as string;
  const allowed: ApplicationStatus[] = [
    "unknown",
    "approved",
    "rejected",
    "under_review",
    "assessment",
    "interview",
  ];

  const status = allowed.includes(rawStatus as ApplicationStatus)
    ? (rawStatus as ApplicationStatus)
    : "unknown";

  return { status };
}

export function useApplicationStatus(applicationId: string) {
  const [status, setStatus] = useState<ApplicationStatus>("unknown");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] =
    useState<EmotionalState>("waiting");
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.3);

  const retryCount = useRef(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const abortController = useRef<AbortController | null>(null);
  const celebrationTimer = useRef<NodeJS.Timeout | null>(null);

  // Make emotional hook soft/optional; we only care if applyResonance exists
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
      return "Your journey hasn't started yet. We'll find it soon.";
    }
    if (msg.includes("timeout")) {
      return "Patience is wisdom. We're still looking...";
    }
    if (msg.includes("50")) {
      return "Our records are resting. Try again gently.";
    }
    return "Something needs our attention. Would you like to try again?";
  }, []);

  const mapStatusToEmotion = useCallback(
    (s: ApplicationStatus): EmotionalState => {
      switch (s) {
        case "approved":
          return "celebrating";
        case "rejected":
          return "reflective";
        case "under_review":
          return "hopeful";
        case "assessment":
          return "focused";
        case "interview":
          return "preparing";
        default:
          return "waiting";
      }
    },
    []
  );

  const fetchStatus = useCallback(async () => {
    abortController.current?.abort();
    abortController.current = new AbortController();
    setLoading(true);
    setError(null);
    retryCount.current = 0;

    const doFetch = async () => {
      const soulprintContext = getSoulprintContext?.();

      const result = await fetchApplicationStatusApi(applicationId, {
        emotionalContext: soulprintContext,
        signal: abortController.current?.signal,
      });

      const rawStatus = result.status;
      const resonantStatus: ApplicationStatus = emotional?.applyResonance
        ? (emotional.applyResonance(rawStatus, "calm") as ApplicationStatus)
        : rawStatus;

      const newEmotionalState = mapStatusToEmotion(resonantStatus);

      // Celebrate positive updates
      if (resonantStatus === "approved" && status !== "approved") {
        setResonanceLevel(0.9);
        setEmotionalState("celebrating");

        celebrationTimer.current = setTimeout(() => {
          setEmotionalState(newEmotionalState);
          setResonanceLevel(0.6);
        }, CELEBRATION_DURATION);
      } else {
        setEmotionalState(newEmotionalState);
        setResonanceLevel(
          newEmotionalState === "celebrating" ? 0.9 : 0.6
        );
      }

      setStatus(resonantStatus);
      setLastUpdated(new Date());
    };

    try {
      await doFetch();
    } catch (err) {
      // Abort is not a "real" error
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      const gentleError = getGentleError(err);
      setError(gentleError);
      setEmotionalState("concerned");
      setResonanceLevel(0.2);

      // Patient retry logic
      if (retryCount.current < MAX_RETRIES) {
        const delay = RETRY_DELAYS[retryCount.current];
        retryCount.current += 1;

        await new Promise((resolve) => setTimeout(resolve, delay));
        return fetchStatus();
      }
    } finally {
      setLoading(false);
    }
  }, [
    applicationId,
    emotional,
    getGentleError,
    getSoulprintContext,
    mapStatusToEmotion,
    status,
  ]);

  // Initialize and refresh status
  useEffect(() => {
    fetchStatus();

    // Set up gentle periodic checks
    intervalRef.current = setInterval(
      fetchStatus,
      STATUS_REFRESH_INTERVAL
    );

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (celebrationTimer.current)
        clearTimeout(celebrationTimer.current);
      abortController.current?.abort();
    };
  }, [fetchStatus]);

  // Manual refresh with emotional awareness
  const refreshStatus = useCallback(() => {
    setEmotionalState("checking");
    setResonanceLevel(0.7);
    fetchStatus();
  }, [fetchStatus]);

  return {
    status,
    loading,
    error,
    emotionalState,
    resonanceLevel,
    lastUpdated,
    refreshStatus,
  };
}
