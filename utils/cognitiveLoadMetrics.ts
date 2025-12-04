// utils/cognitiveLoadMetrics.ts

/**
 * Neurodiversity-Aware Cognitive Load Monitoring System
 * Hardened with emotional resonance and cognitive protection protocols
 */

// Local structural types – decoupled from '@/types/*'

export type EmotionalVector = [number, number, number];

export enum CognitiveLoadLevel {
  Calm = 0,
  Balanced = 1,
  Strained = 2,
  Overload = 3,
}

export type UserState =
  | 'ACTIVE'
  | 'OVERLOAD_RECOVERY'
  | 'SLEEP_MODE'
  | (string & {});

export type VoiceMode =
  | 'ACTIVE_LISTENING'
  | 'CALM_PAUSE'
  | (string & {});

export interface NeuroUser {
  soulprint: {
    neuroPreferences: {
      sensitivity: {
        visual: number;
        auditory: number;
      };
      interactionRules: {
        maxChoices: number;
      };
    };
  };
  journeyProfile: {
    noveltySeeking: number;
    socialPreference: 'solo' | 'group' | 'mixed' | (string & {});
  };
}

// Cognitive load factors
export type CognitiveLoadFactors = {
  visualComplexity: number; // 0-1 (simple to complex)
  choiceDensity: number; // 0-1 (few to many choices)
  informationNovelty: number; // 0-1 (familiar to novel)
  emotionalWeight: number; // 0-1 (neutral to intense)
  taskCriticality: number; // 0-1 (low to high stakes)
  socialPressure: number; // 0-1 (isolated to observed)
  sensoryInput: number; // 0-1 (calm to overwhelming)
};

// Neurodiversity profile weights
export type NeuroWeights = {
  visualSensitivity: number; // 0-1
  choiceSensitivity: number; // 0-1
  noveltySensitivity: number; // 0-1
  emotionalSensitivity: number; // 0-1
  socialSensitivity: number; // 0-1
  sensorySensitivity: number; // 0-1
};

// Mitigation strategies
export type MitigationStrategy =
  | 'REDUCE_CHOICES'
  | 'SIMPLIFY_VISUALS'
  | 'ADD_PAUSES'
  | 'DECREASE_PACE'
  | 'REDUCE_INFORMATION'
  | 'ACTIVATE_CALM_MODE'
  | 'SWITCH_TO_VOICE'
  | 'SWITCH_TO_TEXT'
  | 'SUMMON_HEAL'
  | 'INITIATE_RECOVERY';

// Cognitive load metrics
export interface CognitiveLoadMetrics {
  rawScore: number; // 0-1
  normalizedScore: number; // 0-1
  level: CognitiveLoadLevel;
  primaryStressors: (keyof CognitiveLoadFactors)[];
  emotionalInfluence: EmotionalVector;
  stabilityIndex: number; // 0-1 (volatile to stable)
  mitigationRecommendations: MitigationStrategy[];
}

// Cognitive event types
export type CognitiveEventType =
  | 'LOAD_CHANGE'
  | 'OVERLOAD_WARNING'
  | 'MITIGATION_TRIGGERED'
  | 'RECOVERY_START'
  | 'RECOVERY_COMPLETE';

export interface CognitiveEvent {
  timestamp: Date;
  type: CognitiveEventType;
  previousLevel: CognitiveLoadLevel;
  newLevel: CognitiveLoadLevel;
  delta: number;
  stressors: (keyof CognitiveLoadFactors)[];
  activeMitigations: MitigationStrategy[];
}

class CognitiveLoadMonitor {
  // Configuration with neurodiversity defaults
  private config = {
    baseWeights: {
      visualComplexity: 0.18,
      choiceDensity: 0.22,
      informationNovelty: 0.15,
      emotionalWeight: 0.20,
      taskCriticality: 0.10,
      socialPressure: 0.08,
      sensoryInput: 0.07,
    } satisfies Record<keyof CognitiveLoadFactors, number>,
    neurodiversityMultipliers: {
      ADHD: { choiceSensitivity: 1.8, noveltySensitivity: 0.7 },
      Autism: { sensorySensitivity: 2.0, socialSensitivity: 1.9 },
      Dyslexia: { visualSensitivity: 1.7 },
      General: {
        visualSensitivity: 1.0,
        choiceSensitivity: 1.0,
        noveltySensitivity: 1.0,
      },
    },
    thresholds: {
      [CognitiveLoadLevel.Calm]: 0.3,
      [CognitiveLoadLevel.Balanced]: 0.6,
      [CognitiveLoadLevel.Strained]: 0.8,
      [CognitiveLoadLevel.Overload]: 0.95,
    },
    stabilityWindow: 5000, // ms
    bufferSize: 10, // samples for stability calculation
  };

  private state: {
    currentLoad: CognitiveLoadMetrics;
    history: CognitiveLoadMetrics[];
    eventLog: CognitiveEvent[];
    neuroProfile: NeuroWeights;
    lastStabilityCheck: number;
  };

  constructor() {
    this.state = {
      currentLoad: this.createEmptyMetrics(),
      history: [],
      eventLog: [],
      neuroProfile: this.getDefaultNeuroWeights(),
      lastStabilityCheck: Date.now(),
    };
  }

  // Default neuro weights when no profile is present
  private getDefaultNeuroWeights(): NeuroWeights {
    return {
      visualSensitivity: 1.0,
      choiceSensitivity: 1.0,
      noveltySensitivity: 1.0,
      emotionalSensitivity: 1.0,
      socialSensitivity: 1.0,
      sensorySensitivity: 1.0,
    };
  }

  // Initialize with user's neuro profile
  initialize(user: NeuroUser): void {
    this.state.neuroProfile = this.calculateNeuroWeights(user);
    this.state.currentLoad = this.createEmptyMetrics();
  }

  // Calculate neurodiversity weights from user profile
  private calculateNeuroWeights(user: NeuroUser): NeuroWeights {
    const profile = user.soulprint?.neuroPreferences;
    const sensitivity = profile?.sensitivity ?? { visual: 0.5, auditory: 0.5 };
    const interactionRules = profile?.interactionRules ?? { maxChoices: 5 };
    const journey = user.journeyProfile ?? {
      noveltySeeking: 0.5,
      socialPreference: 'mixed',
    };

    const normalizedChoices = Math.min(
      1,
      Math.max(0.3, interactionRules.maxChoices / 7)
    );

    return {
      visualSensitivity: sensitivity.visual,
      choiceSensitivity: normalizedChoices,
      noveltySensitivity: journey.noveltySeeking,
      emotionalSensitivity: 0.5 + sensitivity.auditory * 0.5,
      socialSensitivity: journey.socialPreference === 'solo' ? 0.8 : 0.3,
      sensorySensitivity: (sensitivity.auditory + sensitivity.visual) / 2,
    };
  }

  // Create empty metrics structure
  private createEmptyMetrics(): CognitiveLoadMetrics {
    return {
      rawScore: 0,
      normalizedScore: 0,
      level: CognitiveLoadLevel.Calm,
      primaryStressors: [],
      emotionalInfluence: [0, 0, 0],
      stabilityIndex: 1,
      mitigationRecommendations: [],
    };
  }

  // Core cognitive load calculation
  calculateLoad(
    factors: CognitiveLoadFactors,
    emotionalState: EmotionalVector,
    userState: UserState,
    voiceMode?: VoiceMode
  ): CognitiveLoadMetrics {
    // Apply neurodiversity weighting
    const weightedFactors = this.applyNeuroWeights(factors);

    // Calculate raw score
    let rawScore = 0;
    let totalWeight = 0;

    Object.entries(weightedFactors).forEach(([key, value]) => {
      const weight = this.config.baseWeights[key as keyof CognitiveLoadFactors];
      rawScore += value * weight;
      totalWeight += weight;
    });

    rawScore /= totalWeight;

    // Apply emotional influence
    const emotionalModifier = this.calculateEmotionalImpact(emotionalState);
    rawScore = Math.min(1, rawScore * emotionalModifier);

    // Apply state modifiers
    rawScore = this.applyStateModifiers(rawScore, userState, voiceMode);

    // Determine cognitive load level
    const level = this.determineLoadLevel(rawScore);

    // Identify primary stressors
    const primaryStressors = this.identifyStressors(weightedFactors);

    // Calculate stability
    const stabilityIndex = this.calculateStability(rawScore);

    // Generate mitigations
    const mitigationRecommendations = this.generateMitigations(
      level,
      primaryStressors
    );

    // Create new metrics
    const newMetrics: CognitiveLoadMetrics = {
      rawScore,
      normalizedScore: this.normalizeScore(rawScore),
      level,
      primaryStressors,
      emotionalInfluence: [...emotionalState],
      stabilityIndex,
      mitigationRecommendations,
    };

    // Update state and history
    this.updateState(newMetrics);

    return newMetrics;
  }

  // Apply neurodiversity weights to factors
  private applyNeuroWeights(
    factors: CognitiveLoadFactors
  ): CognitiveLoadFactors {
    const p = this.state.neuroProfile;
    return {
      visualComplexity: factors.visualComplexity * p.visualSensitivity,
      choiceDensity: factors.choiceDensity * p.choiceSensitivity,
      informationNovelty:
        factors.informationNovelty * p.noveltySensitivity,
      emotionalWeight: factors.emotionalWeight * p.emotionalSensitivity,
      taskCriticality: factors.taskCriticality,
      socialPressure: factors.socialPressure * p.socialSensitivity,
      sensoryInput: factors.sensoryInput * p.sensorySensitivity,
    };
  }

  // Calculate emotional impact on cognitive load
  private calculateEmotionalImpact(emotionalState: EmotionalVector): number {
    // Calculate emotional magnitude
    const magnitude = Math.sqrt(
      emotionalState[0] ** 2 +
        emotionalState[1] ** 2 +
        emotionalState[2] ** 2
    );

    // Negative emotions have stronger impact
    const negativityBias =
      1 +
      Math.max(
        0,
        -emotionalState[0],
        -emotionalState[1],
        -emotionalState[2]
      );

    return Math.min(2, 1 + magnitude * negativityBias * 0.8);
  }

  // Apply state-based modifiers
  private applyStateModifiers(
    score: number,
    userState: UserState,
    voiceMode?: VoiceMode
  ): number {
    // State modifiers
    if (userState === 'OVERLOAD_RECOVERY') return score * 1.3;
    if (userState === 'SLEEP_MODE') return score * 0.7;

    // Voice mode modifiers
    if (voiceMode === 'ACTIVE_LISTENING') return score * 1.2;
    if (voiceMode === 'CALM_PAUSE') return score * 0.6;

    return score;
  }

  // Determine cognitive load level
  private determineLoadLevel(score: number): CognitiveLoadLevel {
    if (score <= this.config.thresholds[CognitiveLoadLevel.Calm])
      return CognitiveLoadLevel.Calm;
    if (score <= this.config.thresholds[CognitiveLoadLevel.Balanced])
      return CognitiveLoadLevel.Balanced;
    if (score <= this.config.thresholds[CognitiveLoadLevel.Strained])
      return CognitiveLoadLevel.Strained;
    return CognitiveLoadLevel.Overload;
  }

  // Identify primary stressors
  private identifyStressors(
    factors: CognitiveLoadFactors
  ): (keyof CognitiveLoadFactors)[] {
    const sorted = Object.entries(factors)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2);

    return sorted.map(
      ([key]) => key as keyof CognitiveLoadFactors
    );
  }

  // Calculate stability index
  private calculateStability(currentScore: number): number {
    const now = Date.now();
    const timeDiff = now - this.state.lastStabilityCheck;

    if (timeDiff < 1000 || this.state.history.length < 2) {
      return this.state.currentLoad.stabilityIndex;
    }

    // Calculate variance
    const scores = this.state.history
      .slice(-this.config.bufferSize)
      .map((m) => m.rawScore);

    scores.push(currentScore);

    const mean =
      scores.reduce((sum, val) => sum + val, 0) / scores.length;
    const variance =
      scores.reduce(
        (sum, val) => sum + Math.pow(val - mean, 2),
        0
      ) / scores.length;

    // Normalize to 0-1 (higher = more stable)
    const stability = Math.exp(-variance * 10);

    this.state.lastStabilityCheck = now;
    return Math.max(0.1, Math.min(1, stability));
  }

  // Generate mitigation strategies
  private generateMitigations(
    level: CognitiveLoadLevel,
    stressors: (keyof CognitiveLoadFactors)[]
  ): MitigationStrategy[] {
    const mitigations: MitigationStrategy[] = [];

    // Level-based mitigations
    if (level >= CognitiveLoadLevel.Strained) {
      mitigations.push('ADD_PAUSES', 'DECREASE_PACE');
    }

    if (level >= CognitiveLoadLevel.Overload) {
      mitigations.push('ACTIVATE_CALM_MODE', 'SUMMON_HEAL');
    }

    // Stressor-specific mitigations
    if (stressors.includes('visualComplexity')) {
      mitigations.push('SIMPLIFY_VISUALS');
    }

    if (stressors.includes('choiceDensity')) {
      mitigations.push('REDUCE_CHOICES');
    }

    if (
      stressors.includes('informationNovelty') ||
      stressors.includes('sensoryInput')
    ) {
      mitigations.push('REDUCE_INFORMATION');
    }

    if (stressors.includes('socialPressure')) {
      mitigations.push('SWITCH_TO_VOICE');
    }

    // Ensure unique mitigations
    return [...new Set(mitigations)];
  }

  // Update state with new metrics
  private updateState(metrics: CognitiveLoadMetrics): void {
    const previousLevel = this.state.currentLoad.level;

    // Record event if level changed
    if (metrics.level !== previousLevel) {
      this.recordEvent({
        previousLevel,
        newLevel: metrics.level,
        delta:
          metrics.normalizedScore -
          this.state.currentLoad.normalizedScore,
        stressors: metrics.primaryStressors,
        activeMitigations: metrics.mitigationRecommendations,
      });
    }

    // Update state
    this.state.currentLoad = metrics;
    this.state.history.push(metrics);

    // Maintain history size
    if (this.state.history.length > this.config.bufferSize * 2) {
      this.state.history.shift();
    }
  }

  // Record cognitive event
  private recordEvent(
    event: Omit<CognitiveEvent, 'timestamp' | 'type'>
  ): void {
    const fullEvent: CognitiveEvent = {
      timestamp: new Date(),
      type: 'LOAD_CHANGE',
      ...event,
    };

    this.state.eventLog.push(fullEvent);

    // Maintain event log size
    if (this.state.eventLog.length > 100) {
      this.state.eventLog.shift();
    }
  }

  // Get current cognitive load metrics
  getCurrentMetrics(): CognitiveLoadMetrics {
    return { ...this.state.currentLoad };
  }

  // Get cognitive load history
  getHistory(): CognitiveLoadMetrics[] {
    return [...this.state.history];
  }

  // Get event log
  getEventLog(): CognitiveEvent[] {
    return [...this.state.eventLog];
  }

  // Normalize score for reporting
  private normalizeScore(score: number): number {
    // Apply sigmoid normalization for better distribution
    return 1 / (1 + Math.exp(-10 * (score - 0.5)));
  }

  // Trigger manual mitigation (for testing/recovery)
  applyMitigation(strategy: MitigationStrategy): void {
    if (
      !this.state.currentLoad.mitigationRecommendations.includes(
        strategy
      )
    ) {
      this.state.currentLoad.mitigationRecommendations.push(
        strategy
      );

      // Record mitigation event
      this.state.eventLog.push({
        timestamp: new Date(),
        type: 'MITIGATION_TRIGGERED',
        previousLevel: this.state.currentLoad.level,
        newLevel: this.state.currentLoad.level,
        delta: 0,
        stressors: [],
        activeMitigations: [strategy],
      });
    }
  }

  // Start recovery process
  initiateRecovery(): void {
    this.state.eventLog.push({
      timestamp: new Date(),
      type: 'RECOVERY_START',
      previousLevel: this.state.currentLoad.level,
      newLevel: CognitiveLoadLevel.Calm,
      delta: -0.5,
      stressors: [],
      activeMitigations: ['INITIATE_RECOVERY'],
    });

    // Simulate recovery
    this.state.currentLoad = {
      ...this.createEmptyMetrics(),
      mitigationRecommendations: [],
    };

    this.state.eventLog.push({
      timestamp: new Date(),
      type: 'RECOVERY_COMPLETE',
      previousLevel: CognitiveLoadLevel.Overload,
      newLevel: CognitiveLoadLevel.Calm,
      delta: -0.8,
      stressors: [],
      activeMitigations: [],
    });
  }
}

// Export singleton instance
export const cognitiveLoadMonitor = new CognitiveLoadMonitor();

// React-style integration hook (no direct React dependency here)
export function useCognitiveLoad() {
  return {
    calculateLoad:
      cognitiveLoadMonitor.calculateLoad.bind(cognitiveLoadMonitor),
    getCurrentMetrics:
      cognitiveLoadMonitor.getCurrentMetrics.bind(
        cognitiveLoadMonitor
      ),
    applyMitigation:
      cognitiveLoadMonitor.applyMitigation.bind(cognitiveLoadMonitor),
    initiateRecovery:
      cognitiveLoadMonitor.initiateRecovery.bind(
        cognitiveLoadMonitor
      ),
  };
}

// DOM helper – safe to call from client-only code
export const adjustContentForCognitiveLoad = (loadLevel: number) => {
  if (typeof document === 'undefined') return;

  const elements = document.querySelectorAll(
    '[data-cognitive-adjust]'
  );

  elements.forEach((el) => {
    if (loadLevel > 70) {
      el.classList.add('simplified-view');
      el.classList.remove('detailed-view');
    } else {
      el.classList.add('detailed-view');
      el.classList.remove('simplified-view');
    }
  });
};

// --- Voice command throttling ---

export interface ResonanceState {
  valence: number;   // -1 to 1
  entropy: number;   // 0 to 1
  [key: string]: unknown;
}

export interface CognitiveProfile {
  attentionSpan: number;    // 0-1
  processingSpeed: number;  // 0-1
  [key: string]: unknown;
}

/**
 * Applies cognitive throttling to voice commands
 *
 * @param complexity Command complexity level
 * @param emotionalState Current emotional resonance
 * @param cognitiveProfile User's cognitive profile
 * @returns Whether command is allowed
 */
export function applyCognitiveThrottling(
  complexity: number,
  emotionalState?: ResonanceState,
  cognitiveProfile?: CognitiveProfile
): boolean {
  // Default thresholds
  let maxComplexity = 3;
  let maxCommands = 10;

  // Adjust based on cognitive profile
  if (cognitiveProfile) {
    if (cognitiveProfile.attentionSpan < 0.7) {
      maxComplexity = Math.min(maxComplexity, 2);
      maxCommands = Math.min(maxCommands, 8);
    }
    if (cognitiveProfile.processingSpeed < 0.6) {
      maxComplexity = Math.min(maxComplexity, 1);
      maxCommands = Math.min(maxCommands, 6);
    }
  }

  // Adjust based on emotional state
  if (emotionalState) {
    // High entropy reduces capacity
    if (emotionalState.entropy > 0.7) {
      maxComplexity = Math.max(1, maxComplexity - 1);
      maxCommands = Math.max(4, maxCommands - 2);
    }

    // Apply emotional throttling
    if (
      !applyEmotionalCommandThrottling(
        emotionalState,
        complexity
      )
    ) {
      return false;
    }
  }

  // Note: maxCommands would be enforced by the caller’s session logic
  return complexity <= maxComplexity;
}

/**
 * Emotional command throttling (He@l agent integration)
 */
function applyEmotionalCommandThrottling(
  emotionalState: ResonanceState,
  commandComplexity: number
): boolean {
  // Block complex commands during distress
  if (emotionalState.valence < -0.6 && commandComplexity > 1) {
    return false;
  }

  // Limit command rate during high entropy
  if (emotionalState.entropy > 0.8) {
    return commandComplexity === 1;
  }

  return true;
}
