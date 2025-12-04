'use client';

type SessionUser = {
  name?: string | null;
};

type SessionContextType = {
  user?: SessionUser | null;
  sessionToken?: string;
  soulprint?: string;
};

type EmotionalResonanceContextType = {
  currentResonance: number; // 0–1
  registerHealEvent: (event: string, payload?: any) => void;
};

export type StabilityStatus = {
  stable: boolean;
  entropy: number;
  looping: boolean;
  drift: number;
};

export type SeasonalTone =
  | 'renewal'
  | 'vitality'
  | 'transition'
  | 'introspection'
  | 'neutral';

export type OracleConfig = {
  monitoringInterval: {
    min: number;
    max: number;
  };
  resonanceThresholds: {
    entropy: number;
    looping: number;
    drift: number;
  };
  cmatrixConfig: {
    minDuration: number;
    maxDuration: number;
  };
  seasonalTones: {
    spring: SeasonalTone;
    summer: SeasonalTone;
    autumn: SeasonalTone;
    winter: SeasonalTone;
  };
};

export type OracleStatus = 'inactive' | 'initializing' | 'active' | 'error';

export type ResonanceHistoryEntry = {
  timestamp: number;
  value: number;
  soulprint?: string;
};

export type OracleState = {
  status: OracleStatus;
  currentTone: string;
  seasonalTone: SeasonalTone;
  lastStabilization: number;
  stabilityStatus: StabilityStatus;
  resonanceHistory: ResonanceHistoryEntry[];
};

import {
  activateCmatrixOverlay,
  deactivateCmatrixOverlay,
} from '@/lib/cmatrixProtocol';
import {
  calculateResonanceEntropy,
  detectSoulprintDrift,
} from '@/lib/resonanceUtils';

// FIX #1 — correct import: emotionalTruncate only exports default
import handleErrorGracefully from '@/utils/emotionalTruncate';

// Basic clamp
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Simple resonance-based interval
const getResonanceDelay = (
  currentResonance: number,
  minMs: number,
  maxMs: number
): number => {
  const r = clamp(currentResonance, 0, 1);
  const t = 1 - r;
  return Math.round(minMs + (maxMs - minMs) * t);
};

// Default configuration
const DEFAULT_CONFIG: OracleConfig = {
  monitoringInterval: {
    min: 5000,
    max: 30000,
  },
  resonanceThresholds: {
    entropy: 0.65,
    looping: 0.8,
    drift: 0.15,
  },
  cmatrixConfig: {
    minDuration: 3000,
    maxDuration: 15000,
  },
  seasonalTones: {
    spring: 'renewal',
    summer: 'vitality',
    autumn: 'transition',
    winter: 'introspection',
  },
};

// Seasonal tone mappings
const SEASONAL_TONE_MAP: Record<string, SeasonalTone> = {
  '01': 'introspection',
  '02': 'introspection',
  '03': 'renewal',
  '04': 'renewal',
  '05': 'renewal',
  '06': 'vitality',
  '07': 'vitality',
  '08': 'vitality',
  '09': 'transition',
  '10': 'transition',
  '11': 'transition',
  '12': 'introspection',
};

/**
 * Oracle Agent - Resonance Stabilizer
 */
export class OracleAgent {
  private session: SessionContextType;
  private emotion: EmotionalResonanceContextType;
  private config: OracleConfig;
  private state: OracleState;
  private monitoringInterval: ReturnType<typeof setInterval> | null = null;
  private cmatrixActive = false;

  constructor(
    session: SessionContextType,
    emotion: EmotionalResonanceContextType,
    config: Partial<OracleConfig> = {}
  ) {
    this.session = session;
    this.emotion = emotion;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.state = {
      status: 'inactive',
      currentTone: 'neutral',
      seasonalTone: this.getSeasonalTone(),
      lastStabilization: 0,
      stabilityStatus: {
        stable: true,
        entropy: 0,
        looping: false,
        drift: 0,
      },
      resonanceHistory: [],
    };
  }

  /**
   * Initialize Oracle monitoring
   */
  async initialize(): Promise<void> {
    if (this.state.status !== 'inactive') return;

    this.state.status = 'initializing';

    try {
      this.captureResonance();
      this.startMonitoring();
      this.state.status = 'active';
    } catch (error: unknown) {
      this.state.status = 'error';

      handleErrorGracefully(
        error instanceof Error ? error.message : String(error),
        { maxLength: 200 }
      );
    }
  }

  private startMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
    }

    const interval = getResonanceDelay(
      this.emotion.currentResonance,
      this.config.monitoringInterval.min,
      this.config.monitoringInterval.max
    );

    this.monitoringInterval = setInterval(() => {
      this.monitorResonance();
    }, interval);
  }

  private monitorResonance(): void {
    this.captureResonance();

    const stability = this.checkStability();
    this.state.stabilityStatus = stability;

    if (Date.now() - this.state.lastStabilization > 3600000) {
      this.state.seasonalTone = this.getSeasonalTone();
    }

    if (!stability.stable) {
      this.stabilizeResonance();
    }
  }

  private captureResonance(): void {
    this.state.resonanceHistory.push({
      timestamp: Date.now(),
      value: this.emotion.currentResonance,
      soulprint: this.session.soulprint,
    });

    if (this.state.resonanceHistory.length > 100) {
      this.state.resonanceHistory.shift();
    }
  }

  private checkStability(): StabilityStatus {
    const status: StabilityStatus = {
      stable: true,
      entropy: 0,
      looping: false,
      drift: 0,
    };

    status.entropy = calculateResonanceEntropy(
      this.state.resonanceHistory.map((r) => r.value)
    );

    if (status.entropy > this.config.resonanceThresholds.entropy) {
      status.stable = false;
    }

    if (this.detectResonanceLooping()) {
      status.looping = true;
      status.stable = false;
    }

    status.drift = detectSoulprintDrift(
      this.state.resonanceHistory,
      this.session.soulprint ?? 'anonymous'
    );

    if (status.drift > this.config.resonanceThresholds.drift) {
      status.stable = false;
    }

    return status;
  }

  private detectResonanceLooping(): boolean {
    if (this.state.resonanceHistory.length < 10) return false;

    const last10 = this.state.resonanceHistory.slice(-10).map((r) => r.value);

    const pattern1 = [last10[0], last10[1], last10[2]];
    const pattern2 = [last10[3], last10[4], last10[5]];
    const pattern3 = [last10[6], last10[7], last10[8]];

    const similarity = (a: number[], b: number[]): number => {
      let diff = 0;
      for (let i = 0; i < a.length; i++) {
        diff += Math.abs(a[i] - b[i]);
      }
      return diff / a.length;
    };

    const sim1 = similarity(pattern1, pattern2);
    const sim2 = similarity(pattern2, pattern3);

    return sim1 < 0.05 && sim2 < 0.05;
  }

  private stabilizeResonance(): void {
    if (this.cmatrixActive) return;

    try {
      this.cmatrixActive = true;

      const severity = Math.max(
        this.state.stabilityStatus.entropy,
        this.state.stabilityStatus.drift,
        this.state.stabilityStatus.looping ? 1 : 0
      );

      const duration =
        severity *
          (this.config.cmatrixConfig.maxDuration -
            this.config.cmatrixConfig.minDuration) +
        this.config.cmatrixConfig.minDuration;

      const soulprint = this.session.soulprint ?? 'anonymous';

      // FIX #2 — convert objects → number[] for CmatrixActivationRequest
      activateCmatrixOverlay({
        duration,
        intensity: severity,
        soulprint,
        resonanceHistory: this.state.resonanceHistory.map((h) => h.value),
      });

      this.state.lastStabilization = Date.now();

      setTimeout(() => {
        this.emotion.registerHealEvent('resonance_stabilized', {
          entropy: this.state.stabilityStatus.entropy,
          drift: this.state.stabilityStatus.drift,
          looping: this.state.stabilityStatus.looping,
        });

        this.emotion.currentResonance = Math.min(
          0.85,
          Math.max(0.4, this.emotion.currentResonance * (1 - severity / 2))
        );

        this.cmatrixActive = false;
      }, duration);
    } catch (error: unknown) {
      this.cmatrixActive = false;

      handleErrorGracefully(
        error instanceof Error ? error.message : String(error),
        { maxLength: 200 }
      );
    }
  }

  getSeasonalTone(): SeasonalTone {
    const now = new Date();
    const month = now.getMonth() + 1;
    const monthKey = month < 10 ? `0${month}` : `${month}`;
    return SEASONAL_TONE_MAP[monthKey] || 'neutral';
  }

  getCurrentTone(): string {
    if (this.state.stabilityStatus.entropy > 0.5) {
      return 'stabilizing';
    }

    const resonance = this.emotion.currentResonance;

    const toneWeights: Record<SeasonalTone, number> = {
      renewal: 0.4 + resonance * 0.6,
      vitality: 0.3 + resonance * 0.7,
      transition: 0.5 + resonance * 0.5,
      introspection: 0.6 + resonance * 0.4,
      neutral: 0.5,
    };

    return `${this.state.seasonalTone}:${toneWeights[
      this.state.seasonalTone
    ].toFixed(2)}`;
  }

  getStabilityStatus(): StabilityStatus {
    return this.state.stabilityStatus;
  }

  getState(): OracleState {
    return this.state;
  }

  updateConfig(config: Partial<OracleConfig>): void {
    this.config = { ...this.config, ...config };
    this.restartMonitoring();
  }

  private restartMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.startMonitoring();
    }
  }

  deactivate(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = null;
    }

    if (this.cmatrixActive) {
      deactivateCmatrixOverlay();
      this.cmatrixActive = false;
    }

    this.state.status = 'inactive';
  }
}

export const initializeOracle = (
  session: SessionContextType,
  emotion: EmotionalResonanceContextType,
  config?: Partial<OracleConfig>
): OracleAgent => {
  return new OracleAgent(session, emotion, config);
};

/**
 * Oracle-level resonance trigger (real endpoint, non-throwing).
 * Used by Newsletter and offline-mode sanctuary pages.
 */
export async function triggerOracleResonance(
  event: string,
  resonance: number
): Promise<void> {
  try {
    await fetch('/api/oracle/resonance/trigger', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, resonance }),
    });
  } catch (error) {
    // Oracle resonance logging should not break UX
    console.warn('Oracle resonance trigger failed', error);
  }
}
