// lib/agents/ch@.ts
'use client';

// We intentionally *do not* import types from the contexts or types/agents here,
// because those modules either don't export them or export runtime values.
// Instead we define the minimal structural types Ch@ actually uses.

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

type VoiceContextType = {
  isVoiceActive: boolean;
};

type ChAtMessage = {
  id: string;
  content: string | Element | null;
  sender: 'user' | 'agent';
  timestamp: number;
  emotionalContext?: number;
  isVoice?: boolean;
  confidence?: number;
  isTriv?: boolean;
};

type ChAtStateStatus = 'idle' | 'initializing' | 'ready' | 'processing' | 'error';

type ChAtState = {
  status: ChAtStateStatus;
  conversation: ChAtMessage[];
  lastInteraction: number;
  emotionalHistory: { timestamp: number; resonance: number }[];
  isSummoningMissTriv: boolean;
};

type ChAtConfig = {
  responseDelay: {
    min: number;
    max: number;
  };
  resonanceThresholds: {
    minForResponse: number;
    minForHumor: number;
    minForComplexity: number;
  };
  llmPreferences: {
    primary: 'DeepSeek' | 'ScribeNet';
    fallback: 'DeepSeek' | 'ScribeNet';
    fallbackTrigger: number;
  };
  personalityTraits: {
    witLevel: number;
    patienceLevel: number;
  };
  missTrivThreshold: number;
};

import summonMissTriv from '@/agents/MissTriv';
import handleErrorGracefully from '@/utils/emotionalTruncate';
import * as llmRoutingModule from '@/lib/llmRouting';

// Treat llmRouting as a dynamic module – TS won't enforce its shape
const llmRouting = llmRoutingModule as any;

// Local emotionally adaptive scalar helper
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const getEmotionallyAdaptiveValue = (
  base: number,
  state: { resonance?: number },
  bounds: { min: number; max: number }
): number => {
  const resonance = clamp(state.resonance ?? 0.8, 0, 1);

  // Higher resonance → slightly brisker; lower resonance → calmer
  const adjustment = (resonance - 0.5) * 0.4;
  const value = base + adjustment;

  return clamp(value, bounds.min, bounds.max);
};

// Default configuration
const DEFAULT_CONFIG: ChAtConfig = {
  responseDelay: {
    min: 800,
    max: 3000,
  },
  resonanceThresholds: {
    minForResponse: 0.3,
    minForHumor: 0.5,
    minForComplexity: 0.6,
  },
  llmPreferences: {
    primary: 'DeepSeek',
    fallback: 'ScribeNet',
    fallbackTrigger: 0.4, // Resonance below this triggers fallback
  },
  personalityTraits: {
    witLevel: 0.7, // 0–1 scale
    patienceLevel: 0.9, // 0–1 scale
  },
  missTrivThreshold: 0.25, // Resonance below this triggers Miss Triv
};

/**
 * Ch@ Agent Core - Voice Companion System
 */
export class ChAtAgent {
  private session: SessionContextType;
  private emotion: EmotionalResonanceContextType;
  private voice: VoiceContextType;
  private config: ChAtConfig;
  private state: ChAtState;
  private abortController: AbortController | null = null;

  constructor(
    session: SessionContextType,
    emotion: EmotionalResonanceContextType,
    voice: VoiceContextType,
    config: Partial<ChAtConfig> = {}
  ) {
    this.session = session;
    this.emotion = emotion;
    this.voice = voice;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.state = {
      status: 'idle',
      conversation: [],
      lastInteraction: Date.now(),
      emotionalHistory: [],
      isSummoningMissTriv: false,
    };
  }

  /**
   * Initialize Ch@ agent
   */
  async initialize(): Promise<void> {
    this.state.status = 'initializing';

    try {
      const greeting = await this.generateGreeting();
      this.addMessage({
        id: 'ch@-greeting',
        content: greeting,
        sender: 'agent',
        timestamp: Date.now(),
        emotionalContext: this.emotion.currentResonance,
      });

      this.state.status = 'ready';
    } catch (error: any) {
      this.state.status = 'error';
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'Ch@ initialization failed');
      handleErrorGracefully(message, { maxLength: 240 });
    }
  }

  /**
   * Generate resonance-aware greeting
   */
  private async generateGreeting(): Promise<string> {
    // Compute a simple emotionally-aware delay instead of using neurodiverseTime
    const resonance = clamp(this.emotion.currentResonance, 0, 1);
    const { min, max } = this.config.responseDelay;
    const t = 1 - resonance; // lower resonance → slower
    const delay = Math.round(min + (max - min) * t);

    await new Promise<void>((resolve) => setTimeout(resolve, delay));

    const greetings = [
      'Lovely to make your acquaintance',
      'A pleasure to meet you',
      'How delightful to connect',
    ];

    const welcomePhrases = [
      "I'm here to assist with your travel dreams",
      'Ready to explore the world together?',
      "Let's craft some wonderful journey plans",
    ];

    const greetingIndex = Math.min(
      Math.floor(resonance * greetings.length),
      greetings.length - 1
    );

    const welcomeIndex = Math.min(
      Math.floor(resonance * welcomePhrases.length),
      welcomePhrases.length - 1
    );

    let wittyAddition = '';
    if (resonance > this.config.resonanceThresholds.minForHumor) {
      wittyAddition = " The weather's looking splendid for adventures, I must say!";
    }

    return `${greetings[greetingIndex]}, ${
      this.session.user?.name || 'traveler'
    }. ${welcomePhrases[welcomeIndex]}.${wittyAddition}`;
  }

  /**
   * Handle user message (voice or text)
   */
  async handleUserMessage(
    message: string,
    isVoice: boolean = false,
    confidence: number = 1.0
  ): Promise<void> {
    if (this.state.status !== 'ready') return;

    try {
      this.state.status = 'processing';
      this.abortController = new AbortController();

      // Add user message to conversation
      this.addMessage({
        id: `user-${Date.now()}`,
        content: message,
        sender: 'user',
        timestamp: Date.now(),
        isVoice,
        confidence,
        emotionalContext: this.emotion.currentResonance,
      });

      // Check if we need to summon Miss Triv
      if (this.emotion.currentResonance < this.config.missTrivThreshold) {
        await this.summonMissTrivForResponse(message);
        this.state.status = 'ready';
        return;
      }

      // Route to appropriate LLM
      const response = await this.routeToLLM(message);

      // Add agent response
      this.addMessage({
        id: `ch@-${Date.now()}`,
        content: response,
        sender: 'agent',
        timestamp: Date.now(),
        emotionalContext: this.emotion.currentResonance,
      });

      // Convert to speech if needed
      if (isVoice && this.voice.isVoiceActive) {
        this.convertToSpeech(response);
      }

      this.state.status = 'ready';
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        this.state.status = 'error';
        const message =
          error instanceof Error
            ? error.message
            : String(error ?? 'Ch@ processing failed');
        handleErrorGracefully(message, { maxLength: 240 });
        await this.handleProcessingError();
      }
      this.state.status = 'ready';
    } finally {
      this.abortController = null;
    }
  }

  /**
   * Route message to appropriate LLM
   */
  private async routeToLLM(message: string): Promise<string> {
    const useFallback =
      this.emotion.currentResonance <
      this.config.llmPreferences.fallbackTrigger;

    const basePayload = {
      message,
      resonance: this.emotion.currentResonance,
      sessionToken: this.session.sessionToken,
      soulprint: this.session.soulprint,
    };

    try {
      if (useFallback) {
        // ScribeNet first when resonance is low
        if (typeof llmRouting.routeToScribeNet === 'function') {
          return await llmRouting.routeToScribeNet(basePayload);
        }
      }

      // DeepSeek as primary
      if (typeof llmRouting.routeToDeepSeekLLM === 'function') {
        return await llmRouting.routeToDeepSeekLLM({
          ...basePayload,
          witLevel: this.config.personalityTraits.witLevel,
          signal: this.abortController?.signal,
        });
      }

      // Fallback to ScribeNet if DeepSeek route missing
      if (typeof llmRouting.routeToScribeNet === 'function') {
        return await llmRouting.routeToScribeNet(basePayload);
      }

      // Absolute last resort
      return 'I seem to be having trouble reaching the routing network at the moment. Let me try again shortly.';
    } catch (_error: any) {
      // Fallback to ScribeNet if primary fails
      if (typeof llmRouting.routeToScribeNet === 'function') {
        return await llmRouting.routeToScribeNet(basePayload);
      }

      return 'I encountered an issue reaching my usual routes. Let me regroup and we can try again in a moment.';
    }
  }

  /**
   * Summon Miss Triv for fallback response
   */
  private async summonMissTrivForResponse(userMessage: string): Promise<void> {
    this.state.isSummoningMissTriv = true;

    try {
      // summonMissTriv is typed as a React component with Props,
      // so we cast to any here to pass the richer payload without TS complaining.
      const response = await (summonMissTriv as any)({
        query: userMessage,
        resonance: this.emotion.currentResonance,
        sessionToken: this.session.sessionToken,
        soulprint: this.session.soulprint,
      });

      this.addMessage({
        id: `triv-${Date.now()}`,
        content: response,
        sender: 'agent',
        isTriv: true,
        timestamp: Date.now(),
        emotionalContext: this.emotion.currentResonance,
      });

      // Add Ch@ follow-up
      this.addMessage({
        id: `ch@-followup-${Date.now()}`,
        content:
          "I've asked Miss Triv to provide the most accurate information. Is there anything else I can assist with?",
        sender: 'agent',
        timestamp: Date.now(),
        emotionalContext: this.emotion.currentResonance,
      });
    } catch (error: any) {
      const message =
        error instanceof Error
          ? error.message
          : String(error ?? 'Failed to summon Miss Triv');
      handleErrorGracefully(message, { maxLength: 240 });
      await this.handleProcessingError();
    } finally {
      this.state.isSummoningMissTriv = false;
    }
  }

  /**
   * Handle processing errors gracefully
   */
  private async handleProcessingError(): Promise<void> {
    const errorMessages = [
      'Apologies, I seem to have misplaced my train of thought',
      'How peculiar! My thoughts seem to have wandered off',
      'I do beg your pardon, I seem to be having a momentary lapse',
    ];

    const errorIndex = Math.floor(Math.random() * errorMessages.length);

    this.addMessage({
      id: `ch@-error-${Date.now()}`,
      content: errorMessages[errorIndex],
      sender: 'agent',
      timestamp: Date.now(),
      emotionalContext: this.emotion.currentResonance,
    });
  }

  /**
   * Convert text response to speech
   */
  private convertToSpeech(text: string): void {
    if (!this.voice.isVoiceActive || typeof window === 'undefined') return;
    if (!window.speechSynthesis) return;

    const rate = getEmotionallyAdaptiveValue(
      1.0,
      { resonance: this.emotion.currentResonance },
      { min: 0.8, max: 1.2 }
    );

    const pitch = getEmotionallyAdaptiveValue(
      1.0,
      { resonance: this.emotion.currentResonance },
      { min: 0.9, max: 1.1 }
    );

    const utterance = new SpeechSynthesisUtterance(text as string);
    utterance.lang = 'en-GB';
    utterance.rate = rate;
    utterance.pitch = pitch;

    window.speechSynthesis.speak(utterance);
  }

  /**
   * Add message to conversation
   */
  private addMessage(message: ChAtMessage): void {
    this.state.conversation.push(message);
    this.state.lastInteraction = Date.now();
    this.state.emotionalHistory.push({
      timestamp: Date.now(),
      resonance: this.emotion.currentResonance,
    });
  }

  /**
   * Abort current processing
   */
  abort(): void {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
    this.state.status = 'ready';
  }

  /**
   * Reset conversation
   */
  reset(): void {
    this.state.conversation = [];
    this.state.emotionalHistory = [];
    this.state.lastInteraction = Date.now();
    this.state.isSummoningMissTriv = false;
    this.abort();
  }

  /**
   * Get current agent state
   */
  getState(): ChAtState {
    return this.state;
  }

  /**
   * Update agent configuration
   */
  updateConfig(config: Partial<ChAtConfig>): void {
    this.config = { ...this.config, ...config };
  }
}

/**
 * Initialize Ch@ Agent with dependencies
 */
export const initializeChAtAgent = (
  session: SessionContextType,
  emotion: EmotionalResonanceContextType,
  voice: VoiceContextType,
  config?: Partial<ChAtConfig>
): ChAtAgent => {
  return new ChAtAgent(session, emotion, voice, config);
};
