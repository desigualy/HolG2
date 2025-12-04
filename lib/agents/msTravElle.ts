// lib/agents/msTravElle.ts
'use client';

// Local structural types – we don't trust the context/types modules for TS-only typing here.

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
};

type OracleContextType = {
  getCurrentResonance: () => Promise<number> | number;
  getCurrentTone: () => string;
};

export type TravelMood =
  | 'adventurous'
  | 'relaxed'
  | 'romantic'
  | 'cultural'
  | 'restorative';

export type ResonanceVector = {
  energy: number;
  calm: number;
  curiosity: number;
};

export type JourneyItinerary = {
  id: string;
  mood: TravelMood;
  theme: string;
  destinations: string[];
  duration: number;
  description: string;
  resonanceVector: ResonanceVector;
  createdAt: number;
  itinerary: any[];
  emotionalOverlays: any[];
  // Dark web extras (optional)
  isDarkWeb?: boolean;
  originalQuery?: string;
  refinedAt?: number;
  previousVersion?: string;
};

export type MsTravElleStateStatus =
  | 'idle'
  | 'initializing'
  | 'ready'
  | 'sculpting'
  | 'trawling'
  | 'refining'
  | 'error';

export type MsTravElleState = {
  status: MsTravElleStateStatus;
  currentJourney: JourneyItinerary | null;
  journeyHistory: JourneyItinerary[];
  lastSculpted: number;
  isDarkWebTrawling: boolean;
  resonanceVector: ResonanceVector;
};

export type MsTravElleConfig = {
  responseDelay: {
    min: number;
    max: number;
  };
  resonanceThresholds: {
    minForCreation: number;
    minForComplexity: number;
    minForDarkWeb: number;
  };
  journeyPreferences: {
    maxOptions: number;
    poeticIntensity: number; // 0–1
    detailLevel: number; // 0–1
  };
  darkWebConfig: {
    maxDepth: number;
    timeout: number;
  };
};

import summonCartElle from '@/agents/CartElle';
import handleErrorGracefully from '@/utils/emotionalTruncate';
import * as journeyRoutingModule from '@/lib/journeyRouting';

// Treat journey routing as an untyped module – avoids TS complaining about shapes
const journeyRouting = journeyRoutingModule as any;

// Basic clamp helper
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

// Simple resonance-based delay: lower resonance → slower
const getResonanceDelay = (
  currentResonance: number,
  minMs: number,
  maxMs: number
): number => {
  const r = clamp(currentResonance, 0, 1);
  const t = 1 - r; // 0 = fast, 1 = slow
  return Math.round(minMs + (maxMs - minMs) * t);
};

// Default configuration
const DEFAULT_CONFIG: MsTravElleConfig = {
  responseDelay: {
    min: 1200,
    max: 5000,
  },
  resonanceThresholds: {
    minForCreation: 0.4,
    minForComplexity: 0.6,
    minForDarkWeb: 0.7,
  },
  journeyPreferences: {
    maxOptions: 3,
    poeticIntensity: 0.8, // 0–1 scale
    detailLevel: 0.7, // 0–1 scale
  },
  darkWebConfig: {
    maxDepth: 2,
    timeout: 15000,
  },
};

// Mood to resonance mapping
const MOOD_RESONANCE_MAP: Record<TravelMood, ResonanceVector> = {
  adventurous: { energy: 0.9, calm: 0.3, curiosity: 0.8 },
  relaxed: { energy: 0.3, calm: 0.9, curiosity: 0.4 },
  romantic: { energy: 0.6, calm: 0.8, curiosity: 0.5 },
  cultural: { energy: 0.5, calm: 0.7, curiosity: 0.9 },
  restorative: { energy: 0.2, calm: 0.95, curiosity: 0.3 },
};

/**
 * Ms Trav-Elle Agent - Journey Sculptor
 */
export class MsTravElleAgent {
  private session: SessionContextType;
  private emotion: EmotionalResonanceContextType;
  private oracle: OracleContextType;
  private config: MsTravElleConfig;
  private state: MsTravElleState;
  private darkWebController: AbortController | null = null;

  constructor(
    session: SessionContextType,
    emotion: EmotionalResonanceContextType,
    oracle: OracleContextType,
    config: Partial<MsTravElleConfig> = {}
  ) {
    this.session = session;
    this.emotion = emotion;
    this.oracle = oracle;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.state = {
      status: 'idle',
      currentJourney: null,
      journeyHistory: [],
      lastSculpted: 0,
      isDarkWebTrawling: false,
      resonanceVector: { energy: 0, calm: 0, curiosity: 0 },
    };
  }

  /**
   * Initialize agent with Oracle resonance
   */
  async initialize(): Promise<void> {
    this.state.status = 'initializing';

    try {
      const oracleResRaw = this.oracle.getCurrentResonance();
      const oracleResonance =
        typeof oracleResRaw === 'number'
          ? oracleResRaw
          : await oracleResRaw;

      this.updateResonanceVector('restorative', oracleResonance);

      this.state.status = 'ready';
    } catch (error: any) {
      this.state.status = 'error';
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'MsTravElle initialization failed');
      handleErrorGracefully(message, { maxLength: 240 });
    }
  }

  /**
   * Sculpt a journey itinerary based on mood and resonance
   */
  async sculptJourney(
    mood: TravelMood,
    parameters: Record<string, any> = {}
  ): Promise<JourneyItinerary> {
    if (this.state.status !== 'ready') {
      throw new Error('Agent not ready for journey sculpting');
    }

    if (
      this.emotion.currentResonance <
      this.config.resonanceThresholds.minForCreation
    ) {
      throw new Error('Resonance too low for journey creation');
    }

    this.state.status = 'sculpting';

    try {
      // Update resonance vector based on mood
      this.updateResonanceVector(mood, this.emotion.currentResonance);

      // Resonance-based delay
      const delay = getResonanceDelay(
        this.emotion.currentResonance,
        this.config.responseDelay.min,
        this.config.responseDelay.max
      );
      await new Promise<void>((resolve) => setTimeout(resolve, delay));

      // Generate itinerary with Dreamweaver LLM
      const itinerary = await this.generateWithDreamweaver(mood, parameters);

      // Enhance with CartElle emotional overlays
      const enhancedItinerary = await (summonCartElle as any)({
        itinerary,
        resonance: this.emotion.currentResonance,
        sessionToken: this.session.sessionToken,
        soulprint: this.session.soulprint,
      });

      this.state.currentJourney = enhancedItinerary;
      this.state.journeyHistory.push(enhancedItinerary);
      this.state.lastSculpted = Date.now();
      this.state.status = 'ready';

      return enhancedItinerary;
    } catch (error: any) {
      this.state.status = 'error';
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'MsTravElle sculptJourney failed');
      handleErrorGracefully(message, { maxLength: 240 });
      throw error;
    }
  }

  /**
   * Generate journey with Dreamweaver LLM
   */
  private async generateWithDreamweaver(
    mood: TravelMood,
    parameters: Record<string, any>
  ): Promise<JourneyItinerary> {
    try {
      if (typeof journeyRouting.routeToDreamweaverLLM === 'function') {
        const response = await journeyRouting.routeToDreamweaverLLM({
          mood,
          resonanceVector: this.state.resonanceVector,
          oracleTone: this.oracle.getCurrentTone(),
          parameters,
          sessionToken: this.session.sessionToken,
          soulprint: this.session.soulprint,
          poeticIntensity: this.config.journeyPreferences.poeticIntensity,
          detailLevel: this.config.journeyPreferences.detailLevel,
        });

        return response.itinerary as JourneyItinerary;
      }

      // If routing function missing, use fallback
      return this.generateFallbackItinerary(mood, parameters);
    } catch (_error: any) {
      // Fallback to simpler itinerary generation
      return this.generateFallbackItinerary(mood, parameters);
    }
  }

  /**
   * Fallback itinerary generation
   */
  private generateFallbackItinerary(
    mood: TravelMood,
    _parameters: Record<string, any>
  ): JourneyItinerary {
    const destinationsByMood: Record<TravelMood, string[]> = {
      adventurous: ['Costa Rica', 'New Zealand', 'Nepal'],
      relaxed: ['Maldives', 'Santorini', 'Bali'],
      romantic: ['Paris', 'Venice', 'Kyoto'],
      cultural: ['Rome', 'Cairo', 'Kyoto'],
      restorative: ['Swiss Alps', 'Canadian Rockies', 'Scottish Highlands'],
    };

    const destinations = destinationsByMood[mood];

    return {
      id: `fallback-${Date.now()}`,
      mood,
      theme: `${mood} escape`,
      destinations: [destinations[0]],
      duration: 7,
      description: `A peaceful ${mood} journey to reconnect with yourself`,
      resonanceVector: this.state.resonanceVector,
      createdAt: Date.now(),
      itinerary: [],
      emotionalOverlays: [],
    };
  }

  /**
   * Activate Dark Web Trawling Mode
   */
  async activateDarkWebTrawling(
    query: string,
    depth: number = 1
  ): Promise<JourneyItinerary[]> {
    if (this.state.status !== 'ready') {
      throw new Error('Agent not ready for dark web trawling');
    }

    if (
      this.emotion.currentResonance <
      this.config.resonanceThresholds.minForDarkWeb
    ) {
      throw new Error('Resonance too low for dark web operations');
    }

    this.state.status = 'trawling';
    this.state.isDarkWebTrawling = true;
    this.darkWebController = new AbortController();

    try {
      if (typeof journeyRouting.activateDarkStreamRelay !== 'function') {
        this.state.status = 'ready';
        this.state.isDarkWebTrawling = false;
        return [];
      }

      const results = await journeyRouting.activateDarkStreamRelay({
        query,
        depth: Math.min(depth, this.config.darkWebConfig.maxDepth),
        resonance: this.emotion.currentResonance,
        sessionToken: this.session.sessionToken,
        soulprint: this.session.soulprint,
        signal: this.darkWebController.signal,
        timeout: this.config.darkWebConfig.timeout,
      });

      const itineraries = await Promise.all(
        (results.signals as any[]).map((signal: any) =>
          this.signalToItinerary(signal, query)
        )
      );

      const validItineraries = itineraries.filter(
        (it: JourneyItinerary | null): it is JourneyItinerary => it !== null
      );

      this.state.status = 'ready';
      this.state.isDarkWebTrawling = false;
      return validItineraries;
    } catch (error: any) {
      this.state.status = 'error';
      this.state.isDarkWebTrawling = false;
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'Dark web trawling failed');
      handleErrorGracefully(message, { maxLength: 240 });
      return [];
    } finally {
      this.darkWebController = null;
    }
  }

  /**
   * Convert dark web signal to itinerary
   */
  private async signalToItinerary(
    signal: any,
    originalQuery: string
  ): Promise<JourneyItinerary | null> {
    try {
      return {
        id: `darkweb-${Date.now()}-${Math.random()
          .toString(36)
          .substring(2, 9)}`,
        mood: 'adventurous',
        theme: `Hidden ${signal.type} experience`,
        destinations: [signal.location],
        duration: signal.duration || 5,
        description: `Off-the-beaten-path experience discovered through deep trawling: ${signal.description}`,
        resonanceVector: this.state.resonanceVector,
        createdAt: Date.now(),
        itinerary: [],
        emotionalOverlays: [],
        isDarkWeb: true,
        originalQuery,
      };
    } catch {
      return null;
    }
  }

  /**
   * Update resonance vector based on mood
   */
  private updateResonanceVector(
    mood: TravelMood,
    currentResonance: number
  ): void {
    const baseVector = MOOD_RESONANCE_MAP[mood];

    this.state.resonanceVector = {
      energy: baseVector.energy * currentResonance,
      calm: baseVector.calm * currentResonance,
      curiosity: baseVector.curiosity * currentResonance,
    };
  }

  /**
   * Refine existing journey with new resonance
   */
  async refineJourney(
    journeyId: string,
    newMood?: TravelMood,
    newResonanceVector?: Partial<ResonanceVector>
  ): Promise<JourneyItinerary> {
    const journey = this.state.journeyHistory.find(
      (j: JourneyItinerary) => j.id === journeyId
    );
    if (!journey) {
      throw new Error('Journey not found');
    }

    this.state.status = 'refining';

    try {
      const delay = getResonanceDelay(
        this.emotion.currentResonance,
        500,
        3000
      );
      await new Promise<void>((resolve) => setTimeout(resolve, delay));

      const updatedJourney: JourneyItinerary = {
        ...journey,
        mood: newMood || journey.mood,
        resonanceVector: {
          ...journey.resonanceVector,
          ...newResonanceVector,
        },
        refinedAt: Date.now(),
        previousVersion: journeyId,
      };

      const enhanced = await (summonCartElle as any)({
        itinerary: updatedJourney,
        resonance: this.emotion.currentResonance,
        sessionToken: this.session.sessionToken,
        soulprint: this.session.soulprint,
      });

      this.state.currentJourney = enhanced;
      this.state.journeyHistory.push(enhanced);
      this.state.status = 'ready';

      return enhanced;
    } catch (error: any) {
      this.state.status = 'error';
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'Journey refinement failed');
      handleErrorGracefully(message, { maxLength: 240 });
      return journey;
    }
  }

  /**
   * Abort current operation
   */
  abort(): void {
    if (this.darkWebController) {
      this.darkWebController.abort();
      this.darkWebController = null;
    }
    this.state.status = 'ready';
    this.state.isDarkWebTrawling = false;
  }

  /**
   * Get current agent state
   */
  getState(): MsTravElleState {
    return this.state;
  }

  /**
   * Update agent configuration
   */
  updateConfig(config: Partial<MsTravElleConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

/**
 * Initialize Ms Trav-Elle Agent
 */
export const initializeMsTravElle = (
  session: SessionContextType,
  emotion: EmotionalResonanceContextType,
  oracle: OracleContextType,
  config?: Partial<MsTravElleConfig>
): MsTravElleAgent => {
  return new MsTravElleAgent(session, emotion, oracle, config);
};
