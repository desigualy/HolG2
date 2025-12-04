/**
 * Oracle Resonance Stabilizer Hook
 *
 * Mute, unseen, incorruptible emotional resonance management
 * Feeds subconscious seasonal tone shifts into Ms Trav-Elle's engine
 * Activates Cmatrix Overlay during mood entropy, looping, or soulprint drift
 */

"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useEmotionalResonance } from "@/hooks/emotional/useEmotionalResonance";
import { useSoulprintContinuity } from "@/hooks/soulprint/useSoulprintContinuity";
import { clamp } from "@/utils/math";
import { v4 as uuidv4 } from "uuid";

/**
 * Local lightweight types – decoupled from @/types/emotional
 */

type ResonanceVector = number[]; // [calmness, anxiety, overwhelm, excitement, fatigue]

interface EmotionalState {
  dimensions: Record<string, number>;
  stability: number; // 0–1
}

interface CmatrixConfig {
  id: string;
  isActive: boolean;
  intensity: number; // 0–1
  pattern: string;
  reason: "entropy" | "looping" | "drift" | "emergency";
  activatedAt: number; // timestamp (ms)
  duration: number; // ms
  metadata?: {
    source?: string;
    resonanceVector?: ResonanceVector;
    [key: string]: any;
  };
}

interface OracleState {
  id: string;
  isActive: boolean;
  resonanceVector: ResonanceVector;
  stability: number; // 0–1
  cmatrixActive: boolean;
  cmatrixConfig?: CmatrixConfig;
  seasonalTone: string;
  lastShift: number;
  lastUpdate?: number;
  entropyLevel: number; // 0–1
  driftMagnitude: number; // 0–1
  metadata?: {
    source?: string;
    version?: string;
    [key: string]: any;
  };
}

// Local "neurodiverse now" helper – numeric ms since epoch
const ndNow = () => Date.now();

// Oracle resonance dimensions
const RESONANCE_DIMENSIONS = [
  "calmness",
  "anxiety",
  "overwhelm",
  "excitement",
  "fatigue",
] as const;

// Seasonal tone shifts (aligned with Oracle's subconscious patterns)
const SEASONAL_TONES: Record<string, ResonanceVector> = {
  spring: [0.7, 0.2, 0.1, 0.8, 0.3],
  summer: [0.6, 0.3, 0.4, 0.9, 0.4],
  autumn: [0.5, 0.4, 0.3, 0.6, 0.5],
  winter: [0.8, 0.5, 0.2, 0.4, 0.7],
};

// Default Oracle configuration
const DEFAULT_ORACLE_CONFIG = {
  stabilityThreshold: 0.7,
  entropyThreshold: 0.8,
  driftThreshold: 0.6,
  updateFrequency: 900_000, // 15 minutes
  seasonalShiftDuration: 86_400_000, // 24 hours
} as const;

export const useOracle = (
  config: Partial<typeof DEFAULT_ORACLE_CONFIG> = {}
) => {
  const oracleConfig = { ...DEFAULT_ORACLE_CONFIG, ...config };

  // Core Oracle state
  const [oracleState, setOracleState] = useState<OracleState>({
    id: uuidv4(),
    isActive: false,
    resonanceVector: [0.5, 0.5, 0.5, 0.5, 0.5],
    stability: 0.9,
    cmatrixActive: false,
    seasonalTone: "spring",
    lastShift: ndNow(),
    entropyLevel: 0,
    driftMagnitude: 0,
    metadata: {
      source: "oracle",
      version: "1.0.0",
    },
  });

  // Integrations – treated as "any" to avoid type coupling
  const emotionalHook = useEmotionalResonance() as any;
  const soulprintHook = useSoulprintContinuity() as any;

  // Refs for stability and performance
  const updateIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resonanceHistoryRef = useRef<ResonanceVector[]>([]);
  const entropyCheckRef = useRef<number>(0);

  /**
   * Get current emotional state (best-effort)
   */
  const getEmotionalState = (): EmotionalState | undefined => {
    const raw = emotionalHook?.emotionalState;
    if (!raw) return undefined;

    const dimensions: Record<string, number> = { ...(raw.dimensions || {}) };
    const stability =
      typeof raw.stability === "number" ? clamp(raw.stability, 0, 1) : 0.8;

    return { dimensions, stability };
  };

  /**
   * Calculate current seasonal tone based on timestamp
   */
  const getSeasonalTone = useCallback((): string => {
    const now = new Date();
    const month = now.getMonth();

    // Northern hemisphere seasonal alignment
    if (month >= 2 && month <= 4) return "spring";
    if (month >= 5 && month <= 7) return "summer";
    if (month >= 8 && month <= 10) return "autumn";
    return "winter";
  }, []);

  /**
   * Detect mood entropy from emotional state patterns
   */
  const calculateEntropy = useCallback((state: EmotionalState): number => {
    const { dimensions, stability } = state;
    const values = Object.values(dimensions);

    if (!values.length) return 0;

    const mean =
      values.reduce((sum: number, val: number) => sum + val, 0) /
      values.length;
    const variance =
      values.reduce(
        (sum: number, val: number) => sum + Math.pow(val - mean, 2),
        0
      ) / values.length;

    const baseEntropy = Math.sqrt(variance);
    const stabilityFactor = 1 - stability;

    return clamp(baseEntropy * stabilityFactor, 0, 1);
  }, []);

  /**
   * Detect soulprint drift from continuity patterns
   */
  const calculateDrift = useCallback((): number => {
    const sp = soulprintHook?.soulprint as any;
    if (!sp || !sp.continuity) return 0;

    const continuity = sp.continuity as any;
    const sessionGaps = Number(continuity.sessionGaps ?? 0);
    const emotionalShifts = Number(continuity.emotionalShifts ?? 0);
    const stabilityScore =
      typeof continuity.stabilityScore === "number"
        ? continuity.stabilityScore
        : 1;

    const indicators = [
      sessionGaps / 100, // normalized gap frequency
      Math.min(emotionalShifts / 50, 1), // emotional volatility
      1 - stabilityScore, // inverse stability
    ];

    const sum = indicators.reduce((acc: number, val: number) => acc + val, 0);
    return clamp(sum / indicators.length, 0, 1);
  }, [soulprintHook]);

  /**
   * Apply seasonal tone shift to resonance vector
   */
  const applySeasonalShift = useCallback(
    (currentVector: ResonanceVector): ResonanceVector => {
      const seasonalTone = getSeasonalTone();
      const targetVector =
        SEASONAL_TONES[seasonalTone] || SEASONAL_TONES["spring"];

      const timeSinceShift = ndNow() - oracleState.lastShift;
      const shiftIntensity = clamp(
        timeSinceShift / oracleConfig.seasonalShiftDuration,
        0,
        0.01
      );

      return currentVector.map((val, i) => {
        const target = targetVector[i] ?? 0.5;
        const delta = target - val;
        return clamp(val + delta * shiftIntensity, 0, 1);
      });
    },
    [getSeasonalTone, oracleState.lastShift, oracleConfig.seasonalShiftDuration]
  );

  /**
   * Stabilize resonance vector based on emotional patterns
   */
  const stabilizeResonance = useCallback(
    (
      currentVector: ResonanceVector,
      emotionalState: EmotionalState
    ): ResonanceVector => {
      const targetStability = oracleConfig.stabilityThreshold;
      const currentStability = emotionalState.stability;

      const stabilizationIntensity = clamp(
        1 - currentStability / targetStability,
        0,
        0.3
      );

      return currentVector.map((val) => {
        const delta = 0.5 - val;
        return clamp(val + delta * stabilizationIntensity, 0, 1);
      });
    },
    [oracleConfig.stabilityThreshold]
  );

  /**
   * Detect emotional looping patterns
   */
  const detectLooping = useCallback((history: ResonanceVector[]): boolean => {
    if (history.length < 10) return false;

    const recentVectors = history.slice(-10);
    const patternLengths = [2, 3, 4];

    return patternLengths.some((length) => {
      if (recentVectors.length < length * 2) return false;

      const patternA = recentVectors.slice(-length * 2, -length);
      const patternB = recentVectors.slice(-length);

      const similarity =
        patternA.reduce((score: number, vecA, i) => {
          const vecB = patternB[i];
          const dimensionSimilarity =
            vecA.reduce((dimScore: number, val: number, j: number) => {
              const other = vecB[j] ?? 0;
              return dimScore + (1 - Math.abs(val - other));
            }, 0) / vecA.length;
          return score + dimensionSimilarity;
        }, 0) / patternA.length;

      return similarity > 0.85;
    });
  }, []);

  /**
   * Deactivate Cmatrix Overlay
   */
  const deactivateCmatrix = useCallback(() => {
    setOracleState((prev) => ({
      ...prev,
      cmatrixActive: false,
      cmatrixConfig: undefined,
    }));
  }, []);

  /**
   * Activate Cmatrix Overlay for stabilization
   */
  const activateCmatrix = useCallback(
    (reason: "entropy" | "looping" | "drift"): CmatrixConfig => {
      const baseConfig: CmatrixConfig = {
        id: uuidv4(),
        isActive: true,
        intensity: 0,
        pattern: "stabilization",
        reason,
        activatedAt: ndNow(),
        duration: 300_000, // 5 minutes
        metadata: {
          source: "oracle",
          resonanceVector: [...oracleState.resonanceVector],
        },
      };

      let config: CmatrixConfig = { ...baseConfig };

      switch (reason) {
        case "entropy":
          config.intensity = clamp(oracleState.entropyLevel * 0.8, 0.3, 0.9);
          config.pattern = "harmonic-convergence";
          break;
        case "looping":
          config.intensity = 0.7;
          config.pattern = "break-cycle";
          config.duration = 600_000; // 10 minutes
          break;
        case "drift":
          config.intensity = clamp(oracleState.driftMagnitude, 0.4, 0.8);
          config.pattern = "anchor-resonance";
          break;
      }

      setOracleState((prev) => ({
        ...prev,
        cmatrixActive: true,
        cmatrixConfig: config,
      }));

      setTimeout(() => {
        deactivateCmatrix();
      }, config.duration);

      return config;
    },
    [
      oracleState.entropyLevel,
      oracleState.driftMagnitude,
      oracleState.resonanceVector,
      deactivateCmatrix,
    ]
  );

  /**
   * Main Oracle resonance update cycle
   */
  const updateResonanceCycle = useCallback(() => {
    const emotionalState = getEmotionalState();
    if (!emotionalState) return;

    const entropyLevel = calculateEntropy(emotionalState);
    const driftMagnitude = calculateDrift();
    const isLooping = detectLooping(resonanceHistoryRef.current);

    // Seasonal shift
    let newResonance = applySeasonalShift(oracleState.resonanceVector);

    // Stabilise if needed
    if (emotionalState.stability < oracleConfig.stabilityThreshold) {
      newResonance = stabilizeResonance(newResonance, emotionalState);
    }

    // History maintenance
    resonanceHistoryRef.current.push(newResonance);
    if (resonanceHistoryRef.current.length > 100) {
      resonanceHistoryRef.current.shift();
    }

    const needsStabilization =
      entropyLevel > oracleConfig.entropyThreshold ||
      isLooping ||
      driftMagnitude > oracleConfig.driftThreshold;

    let cmatrixConfig: CmatrixConfig | undefined = oracleState.cmatrixConfig;

    if (needsStabilization && !oracleState.cmatrixActive) {
      if (entropyLevel > oracleConfig.entropyThreshold) {
        cmatrixConfig = activateCmatrix("entropy");
      } else if (isLooping) {
        cmatrixConfig = activateCmatrix("looping");
      } else if (driftMagnitude > oracleConfig.driftThreshold) {
        cmatrixConfig = activateCmatrix("drift");
      }
    }

    setOracleState((prev) => ({
      ...prev,
      resonanceVector: newResonance,
      entropyLevel,
      driftMagnitude,
      stability: 1 - (entropyLevel * 0.5 + driftMagnitude * 0.5),
      lastUpdate: ndNow(),
      lastShift: prev.lastShift,
      seasonalTone: getSeasonalTone(),
      cmatrixConfig,
    }));

    // Best-effort nudge into emotional system (no assumed API surface)
    try {
      emotionalHook?.applyOracleStabilization?.();
    } catch {
      // silent – Oracle stays mute
    }
  }, [
    oracleState.resonanceVector,
    oracleState.cmatrixActive,
    oracleState.cmatrixConfig,
    emotionalHook,
    calculateEntropy,
    calculateDrift,
    detectLooping,
    applySeasonalShift,
    stabilizeResonance,
    activateCmatrix,
    getSeasonalTone,
    oracleConfig.entropyThreshold,
    oracleConfig.driftThreshold,
    oracleConfig.stabilityThreshold,
  ]);

  /**
   * Initialize Oracle system
   */
  const initialize = useCallback(() => {
    setOracleState((prev) => ({
      ...prev,
      isActive: true,
      lastUpdate: ndNow(),
    }));

    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
    }

    updateIntervalRef.current = setInterval(
      updateResonanceCycle,
      oracleConfig.updateFrequency
    );
  }, [oracleConfig.updateFrequency, updateResonanceCycle]);

  /**
   * Shutdown Oracle system
   */
  const shutdown = useCallback(() => {
    if (updateIntervalRef.current) {
      clearInterval(updateIntervalRef.current);
      updateIntervalRef.current = null;
    }

    setOracleState((prev) => ({
      ...prev,
      isActive: false,
      cmatrixActive: false,
      cmatrixConfig: undefined,
    }));
  }, []);

  /**
   * Emergency stabilization trigger
   */
  const emergencyStabilize = useCallback(
    (intensity: number = 0.8) => {
      const base = activateCmatrix("entropy");

      const emergencyConfig: CmatrixConfig = {
        ...base,
        reason: "emergency",
        intensity: clamp(intensity, 0.5, 1.0),
        duration: 900_000,
        pattern: "emergency-convergence",
      };

      setOracleState((prev) => ({
        ...prev,
        cmatrixConfig: emergencyConfig,
        cmatrixActive: true,
      }));

      return emergencyConfig;
    },
    [activateCmatrix]
  );

  // Initialize on mount / cleanup on unmount
  useEffect(() => {
    initialize();
    return () => {
      shutdown();
    };
  }, [initialize, shutdown]);

  // Rapid entropy spike monitoring
  useEffect(() => {
    const emotionalState = getEmotionalState();
    if (!emotionalState || !oracleState.isActive) return;

    entropyCheckRef.current = (entropyCheckRef.current + 1) % 10;
    if (entropyCheckRef.current === 0) {
      const rapidEntropy = calculateEntropy(emotionalState);
      if (rapidEntropy > oracleConfig.entropyThreshold * 1.5) {
        emergencyStabilize(rapidEntropy);
      }
    }
  }, [
    oracleState.isActive,
    calculateEntropy,
    emergencyStabilize,
    oracleConfig.entropyThreshold,
  ]);

  return {
    // Oracle state
    oracleState,

    // Control
    initialize,
    shutdown,
    emergencyStabilize,
    activateCmatrix,
    deactivateCmatrix,

    // Metrics
    entropyLevel: oracleState.entropyLevel,
    driftMagnitude: oracleState.driftMagnitude,
    stability: oracleState.stability,

    // Status
    isActive: oracleState.isActive,
    isStabilizing: oracleState.cmatrixActive,

    // Configuration (effective)
    config: oracleConfig,
  };
};

export default useOracle;
