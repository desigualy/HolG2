// hooks/deals/usePricePrediction.ts
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { fetchPricePrediction } from "@/lib/predict";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useCognitiveLoad } from "@/hooks/cognitive/useCognitiveLoad";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";

// Local types so we don't depend on broken '@/types/deals'
export type PricePredictionParams = {
  origin: string;
  destination: string;
  dates: {
    start: Date;
    end?: Date | null;
  };
  travelers: number;
  cabinClass?: string;
  // Allow extra fields for future-safe spreading
  [key: string]: any;
};

export type PricePrediction = {
  timestamp: number; // ms since epoch
  confidence: number; // 0–100
  confidenceBand?: any;
  historicalTrend?: any;
  // Any extra fields from the API
  [key: string]: any;
};

export type EmotionalState =
  | "calm"
  | "consulting"
  | "reassured"
  | "concerned"
  | "confident"
  | "recalibrating"
  | "refreshed";

const RETRY_DELAYS = [1000, 3000, 8000]; // Calm, patient retry pattern
const MAX_RETRIES = RETRY_DELAYS.length;
const PREDICTION_CACHE_TIME = 5 * 60 * 1000; // 5 minutes
const COGNITIVE_THRESHOLD = 70; // Cognitive load percentage to simplify output

export function usePricePrediction() {
  const [prediction, setPrediction] = useState<PricePrediction | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [emotionalState, setEmotionalState] = useState<EmotionalState>("calm");
  const [resonanceLevel, setResonanceLevel] = useState<number>(0.4);

  const retryCount = useRef(0);
  const abortController = useRef<AbortController | null>(null);
  const predictionCache = useRef<Map<string, PricePrediction>>(new Map());

  // Make emotional hook tolerant to shape + type changes
  const emotionalRaw = useEmotionalResonance() as any;

  const emotional = emotionalRaw as
    | {
        resonanceLevel?: unknown;
        applyResonance?: (value: any, tone?: string) => any;
      }
    | undefined;

  const safeApplyResonance = useCallback(
    (value: any, tone: string) =>
      emotional?.applyResonance ? emotional.applyResonance(value, tone) : value,
    [emotional]
  );

  // Cognitive load – use new hook shape
  const { loadState, registerCognitiveEvent } = useCognitiveLoad() as {
    loadState: { percentage: number };
    registerCognitiveEvent: (event: {
      type: string;
      intensity: number;
      source?: string;
    }) => void;
  };

  const { getSoulprintContext } = useSoulprintContinuity();

  const getCacheKey = useCallback((params: PricePredictionParams): string => {
    return JSON.stringify({
      origin: params.origin,
      destination: params.destination,
      startDate: params.dates.start.toISOString().split("T")[0],
      endDate: params.dates.end
        ? params.dates.end.toISOString().split("T")[0]
        : null,
      travelers: params.travelers,
      cabinClass: params.cabinClass,
    });
  }, []);

  const getGentleError = useCallback((err: Error): string => {
    if (err.message.includes("404")) {
      return "This journey hasn't been charted yet. Try different stars.";
    }
    if (err.message.includes("timeout")) {
      return "Wisdom takes time. The Oracle is consulting the stars...";
    }
    if (err.message.includes("50")) {
      return "The price constellations are realigning. Try again gently.";
    }
    return "The future is clouded. Would you like to try again?";
  }, []);

  const predictPrice = useCallback(
    async (params: PricePredictionParams) => {
      // Clear previous state
      abortController.current?.abort();
      abortController.current = new AbortController();
      setLoading(true);
      setError(null);
      setEmotionalState("consulting");
      setResonanceLevel(0.6);
      retryCount.current = 0;

      registerCognitiveEvent({
        type: "price-prediction",
        intensity: 20,
        source: "usePricePrediction",
      });

      try {
        // Check cache first
        const cacheKey = getCacheKey(params);
        const cachedPrediction = predictionCache.current.get(cacheKey);

        if (
          cachedPrediction &&
          Date.now() - cachedPrediction.timestamp < PREDICTION_CACHE_TIME
        ) {
          setPrediction(cachedPrediction);
          setEmotionalState("reassured");
          setResonanceLevel(0.5);
          return;
        }

        // Fetch new prediction with emotional + cognitive context
        const soulprintContext = getSoulprintContext();

        const result = (await fetchPricePrediction(
          {
            ...params,
            emotionalContext: soulprintContext,
            cognitiveLoad: loadState.percentage,
          },
          {
            signal: abortController.current.signal,
          }
        )) as PricePrediction;

        // Apply emotional resonance to prediction
        const resonantPrediction = safeApplyResonance(
          result,
          "hopeful"
        ) as PricePrediction;

        // Simplify output if cognitive load is high
        const finalPrediction: PricePrediction =
          loadState.percentage > COGNITIVE_THRESHOLD
            ? {
                ...resonantPrediction,
                confidenceBand: undefined,
                historicalTrend: undefined,
              }
            : resonantPrediction;

        // Ensure timestamp exists for cache expiry; fallback to now
        if (typeof finalPrediction.timestamp !== "number") {
          finalPrediction.timestamp = Date.now();
        }

        // Update cache
        predictionCache.current.set(cacheKey, finalPrediction);

        setPrediction(finalPrediction);
        setEmotionalState("confident");
        setResonanceLevel(0.8);
      } catch (err) {
        const e = err as Error & { name?: string };
        if (e.name === "AbortError") return;

        const gentleError = getGentleError(e);
        setError(gentleError);
        setEmotionalState("concerned");
        setResonanceLevel(0.2);
        setPrediction(null);

        // Patient retry logic
        if (retryCount.current < MAX_RETRIES) {
          const delay = RETRY_DELAYS[retryCount.current];
          retryCount.current += 1;

          await new Promise((resolve) => setTimeout(resolve, delay));
          return predictPrice(params);
        }
      } finally {
        setLoading(false);
      }
    },
    [
      getCacheKey,
      safeApplyResonance,
      getGentleError,
      getSoulprintContext,
      loadState.percentage,
      registerCognitiveEvent,
    ]
  );

  // Oracle resonance adjustment – **numeric coercion** for resonanceLevel
  useEffect(() => {
    if (prediction && emotionalState === "confident") {
      const raw = emotional?.resonanceLevel;

      let baseRes: number;
      if (typeof raw === "number") {
        baseRes = raw;
      } else if (typeof raw === "string") {
        const parsed = parseFloat(raw);
        baseRes = Number.isFinite(parsed) ? parsed : resonanceLevel;
      } else {
        baseRes = resonanceLevel;
      }

      const resonanceBoost = Math.min(1, baseRes + 0.15);
      setResonanceLevel(resonanceBoost);

      // Enhance prediction during peak resonance
      if (resonanceBoost > 0.9) {
        setPrediction((prev: PricePrediction | null) => {
          if (!prev) return prev;
          return {
            ...prev,
            confidence: Math.min(99, (prev.confidence ?? 0) + 5),
          };
        });
      }
    }
  }, [prediction, emotionalState, resonanceLevel, emotional]);

  // Voice-command compatible refresh
  const refreshPrediction = useCallback(
    (params: PricePredictionParams) => {
      setEmotionalState("recalibrating");
      setResonanceLevel(0.7);
      predictPrice(params);
    },
    [predictPrice]
  );

  // Clear cache manually
  const clearCache = useCallback(() => {
    predictionCache.current.clear();
    setEmotionalState("refreshed");
    setResonanceLevel(0.6);
  }, []);

  return {
    prediction,
    loading,
    error,
    emotionalState,
    resonanceLevel,
    predictPrice,
    refreshPrediction,
    clearCache,
  };
}
