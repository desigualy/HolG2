// lib/wit.ts

import { normalizeResonance, cognitiveLoadScore } from '@/lib/utils';
import { ToneEngine } from '@/lib/tone';
import { applyCognitiveLoadScaling } from '@/lib/cognitive/loadScaling';

// Local type definitions ==========================================

export type ResonanceVector = [number, number, number];

export interface EmotionalState {
  valence: number;          // -1 to 1
  arousal: number;          // 0 to 1
  dominance: number;        // -1 to 1
  cognitiveLoad: number;    // 0 to 1
  emotionalEntropy: number; // 0 to 1
}

export interface SoulprintState {
  id?: string;
  resonanceVector?: ResonanceVector;
  cognitivePatterns?: any;
  // allow extra fields without breaking
  [key: string]: any;
}

/**
 * Default resonance weights for neurodiverse users
 */
const DEFAULT_RESONANCE_WEIGHTS: Record<string, ResonanceVector> = {
  ADHD: [0.7, 0.8, 0.6],
  DYSLEXIA: [0.6, 0.5, 0.7],
  AUTISM: [0.8, 0.6, 0.5],
  DEFAULT: [0.7, 0.7, 0.7],
};

/**
 * Core Natural Language Understanding Service
 */
export class WitService {
  private readonly apiUrl: string;
  private readonly apiToken: string;
  private readonly toneEngine = new ToneEngine();
  private sessionContext: Record<string, any> = {};
  private resonanceWeights: ResonanceVector;

  constructor(apiToken: string, resonanceWeights?: ResonanceVector) {
    this.apiUrl = 'https://api.wit.ai';
    this.apiToken = apiToken;
    this.resonanceWeights =
      resonanceWeights || DEFAULT_RESONANCE_WEIGHTS.DEFAULT;
  }

  /**
   * Processes text with emotional and cognitive context
   */
  async processText(
    text: string,
    soulprint?: SoulprintState
  ): Promise<WitResponse> {
    try {
      // Apply cognitive load scaling to input
      const processedText = this.preprocessInput(text, soulprint);

      // Send to Wit.ai
      const response = await this.sendToWit(processedText);

      // Enhance with emotional intelligence
      return this.enhanceWithEmotion(response, text, soulprint);
    } catch (error) {
      // Fallback to ScribeNet with emotional context
      return this.fallbackToScribeNet(text, soulprint);
    }
  }

  /**
   * Processes voice command with emotional context
   */
  async processVoice(
    audioBlob: Blob,
    soulprint?: SoulprintState
  ): Promise<WitResponse> {
    try {
      // Send to Wit.ai
      const response = await this.sendVoiceToWit(audioBlob);

      // Enhance with emotional intelligence
      return this.enhanceWithEmotion(response, response.text, soulprint);
    } catch (error) {
      // We don't have a parsed response here, so fall back generically
      return this.fallbackToScribeNet('Voice command', soulprint);
    }
  }

  /**
   * Preprocesses text input based on cognitive profile
   */
  private preprocessInput(text: string, soulprint?: SoulprintState): string {
    let processed = text;

    // Base cognitive load from text itself
    let loadScore = cognitiveLoadScore(processed);

    // If we have a cognitive profile, scale that load numerically
    if (soulprint?.cognitivePatterns) {
      loadScore = applyCognitiveLoadScaling(
        loadScore,
        soulprint.cognitivePatterns
      );
    }

    // Simplify for high cognitive load
    if (loadScore > 0.65) {
      processed = this.simplifyText(processed);
    }

    return processed;
  }

  /**
   * Sends text query to Wit.ai
   */
  private async sendToWit(text: string): Promise<WitResponse> {
    const url = `${this.apiUrl}/message?v=20230910&q=${encodeURIComponent(
      text
    )}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getHeaders(),
    });

    return this.handleWitResponse(response);
  }

  /**
   * Sends voice audio to Wit.ai
   */
  private async sendVoiceToWit(audioBlob: Blob): Promise<WitResponse> {
    const url = `${this.apiUrl}/speech?v=20230910`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        ...this.getHeaders(),
        'Content-Type': 'audio/wav',
      },
      body: audioBlob,
    });

    return this.handleWitResponse(response);
  }

  /**
   * Handles Wit.ai response with error protection
   */
  private async handleWitResponse(response: Response): Promise<WitResponse> {
    if (!response.ok) {
      throw new Error(`Wit.ai error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
      text: data.text || '',
      intents: data.intents || [],
      entities: data.entities || {},
      traits: data.traits || {},
      confidence: this.calculateConfidence(data),
      context: { ...this.sessionContext, ...(data.context || {}) },
      raw: data,
    };
  }

  /**
   * Enhances Wit response with emotional intelligence
   */
  private enhanceWithEmotion(
    response: WitResponse,
    originalText: string,
    soulprint?: SoulprintState
  ): WitResponse {
    // Analyze emotional tone
    const tone = this.toneEngine.analyzeTone(originalText, soulprint);

    // Apply resonance weights
    const resonanceVector = soulprint?.resonanceVector || [0, 0, 0];
    const weightedConfidence = this.applyResonanceWeight(
      response.confidence,
      resonanceVector
    );

    // Adjust intents based on emotional state
    const enhancedIntents = this.adjustIntentsByEmotion(
      response.intents,
      tone,
      weightedConfidence
    );

    // Update session context with emotional state
    const emotionalContext = {
      valence: tone.valence,
      arousal: tone.arousal,
      dominance: tone.dominance,
      cognitiveLoad: tone.cognitiveLoad,
    };

    return {
      ...response,
      intents: enhancedIntents,
      confidence: weightedConfidence,
      context: {
        ...response.context,
        emotional: emotionalContext,
      },
      emotion: tone,
    };
  }

  /**
   * Fallback processing when Wit.ai fails
   */
  private async fallbackToScribeNet(
    text: string,
    soulprint?: SoulprintState
  ): Promise<WitResponse> {
    // In production, this would call the ScribeNet fallback service
    const tone = this.toneEngine.analyzeTone(text, soulprint);

    // Basic intent extraction as fallback
    const intents = this.extractFallbackIntents(text);

    return {
      text,
      intents,
      entities: {},
      traits: {},
      confidence: 0.7, // Moderate confidence for fallback
      context: {
        ...this.sessionContext,
        emotional: {
          valence: tone.valence,
          arousal: tone.arousal,
          dominance: tone.dominance,
        },
      },
      emotion: tone,
      isFallback: true,
    };
  }

  /**
   * Simplifies text for high cognitive load situations
   */
  private simplifyText(text: string): string {
    const SIMPLIFICATION_RULES: [RegExp, string][] = [
      [/\bhowever\b/gi, 'but'],
      [/\bconsequently\b/gi, 'so'],
      [/\bfurthermore\b/gi, 'also'],
      [/\bin order to\b/gi, 'to'],
      [/\bdespite the fact that\b/gi, 'although'],
      [/\bit is important to note that\b/gi, ''],
      [/, which means that\b/gi, '.'],
    ];

    let simplified = text;
    for (const [regex, replacement] of SIMPLIFICATION_RULES) {
      simplified = simplified.replace(regex, replacement);
    }

    // Take the first sentence after simplification
    const firstSentence = simplified.split(/[.!?]+/)[0]?.trim();
    return firstSentence ? `${firstSentence}.` : text;
  }

  /**
   * Applies emotional resonance to confidence scores
   */
  private applyResonanceWeight(
    confidence: number,
    resonanceVector: ResonanceVector
  ): number {
    const normalizedResonance = normalizeResonance(resonanceVector);
    const resonanceFactor =
      normalizedResonance[0] * this.resonanceWeights[0] +
      normalizedResonance[1] * this.resonanceWeights[1] +
      normalizedResonance[2] * this.resonanceWeights[2];

    return Math.min(1, Math.max(0, confidence * resonanceFactor));
  }

  /**
   * Adjusts intents based on emotional state
   */
  private adjustIntentsByEmotion(
    intents: WitIntent[],
    tone: EmotionalState,
    confidence: number
  ): WitIntent[] {
    if (intents.length === 0) return [];

    // Boost confidence for positive emotions
    const positivityBoost = Math.max(0, tone.valence) * 0.2;

    // Reduce confidence for high cognitive load
    const cognitivePenalty = tone.cognitiveLoad * 0.3;

    return intents
      .map((intent) => ({
        ...intent,
        confidence: Math.min(
          1,
          Math.max(0, intent.confidence + positivityBoost - cognitivePenalty)
        ),
      }))
      .sort((a, b) => b.confidence - a.confidence);
  }

  /**
   * Calculates overall confidence from Wit response
   */
  private calculateConfidence(data: any): number {
    if (!data.intents || data.intents.length === 0) return 0;

    // Use top intent confidence
    const topIntent = data.intents[0];

    // Consider trait confidence
    const traitConfidence = Object.values(data.traits).reduce(
      (sum: number, trait: any) => sum + (trait[0]?.confidence || 0),
      0
    );

    const traitCount = Object.keys(data.traits).length || 1;
    const traitFactor = Math.min(1, traitConfidence / traitCount);

    return Math.min(1, topIntent.confidence * 0.7 + traitFactor * 0.3);
  }

  /**
   * Extracts fallback intents when Wit.ai is unavailable
   */
  private extractFallbackIntents(text: string): WitIntent[] {
    const FALLBACK_INTENTS: {
      regex: RegExp;
      name: string;
      confidence: number;
    }[] = [
      { regex: /book|reserve/, name: 'booking', confidence: 0.8 },
      { regex: /search|find/, name: 'search', confidence: 0.7 },
      { regex: /help|support/, name: 'help', confidence: 0.9 },
      { regex: /cancel|refund/, name: 'cancellation', confidence: 0.75 },
      { regex: /flight|airplane/, name: 'flight', confidence: 0.7 },
      { regex: /hotel|lodge|accommodation/, name: 'hotel', confidence: 0.7 },
      { regex: /itinerary|schedule/, name: 'itinerary', confidence: 0.8 },
      { regex: /price|cost|how much/, name: 'pricing', confidence: 0.85 },
    ];

    const lowerText = text.toLowerCase();
    return FALLBACK_INTENTS.filter((intent) =>
      intent.regex.test(lowerText)
    ).map((intent) => ({
      id: `fallback_${intent.name}`,
      name: intent.name,
      confidence: intent.confidence,
    }));
  }

  /**
   * Updates session context for continuity
   */
  updateContext(context: Record<string, any>): void {
    this.sessionContext = { ...this.sessionContext, ...context };
  }

  /**
   * Resets session context
   */
  resetContext(): void {
    this.sessionContext = {};
  }

  /**
   * Sets resonance weights for neurodiverse profiles
   */
  setResonanceWeights(weights: ResonanceVector): void {
    this.resonanceWeights = weights;
  }

  /**
   * Creates headers for Wit.ai API requests
   */
  private getHeaders(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiToken}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'X-Wit-Client': 'holidaygo2/1.0',
    };
  }
}

/**
 * Emotionally Intelligent Response Generator
 */
export class EmotionalResponseGenerator {
  constructor(private toneEngine: ToneEngine = new ToneEngine()) {}

  /**
   * Generates emotionally appropriate response
   */
  generateResponse(
    witResponse: WitResponse,
    soulprint?: SoulprintState
  ): string {
    if (witResponse.intents.length === 0) {
      return this.handleNoIntent(witResponse, soulprint);
    }

    const topIntent = witResponse.intents[0];
    return this.generateIntentResponse(topIntent, witResponse, soulprint);
  }

  /**
   * Generates response for a specific intent
   */
  private generateIntentResponse(
    intent: WitIntent,
    witResponse: WitResponse,
    soulprint?: SoulprintState
  ): string {
    const emotion: EmotionalState =
      witResponse.emotion || {
        valence: 0,
        arousal: 0,
        dominance: 0,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      };

    // Base responses for different intents
    const responseMap: Record<string, string> = {
      booking: 'I can help with that booking. When would you like to travel?',
      search:
        "I'd be happy to help you find what you need. What are you looking for?",
      help: "I'm here to help. What can I assist you with?",
      cancellation:
        'I can help with your cancellation. Could you provide your booking reference?',
      flight: 'Let me look up flight options for you. Where are you traveling to?',
      hotel:
        'I can find hotel options for you. Which destination are you considering?',
      itinerary:
        'Let me help with your itinerary. What dates are you planning?',
      pricing:
        'I can provide pricing information. Which service are you interested in?',
    };

    // Get base response
    let response =
      responseMap[intent.name] ||
      'I understand you want help with that. Could you tell me more?';

    // Adjust based on emotional state
    response = this.toneEngine.adjustTone(
      response,
      {
        valence: emotion.valence * 0.8,
        arousal: emotion.arousal * 0.6,
        dominance: -0.2, // Slightly submissive
      },
      soulprint
    );

    return response;
  }

  /**
   * Handles cases with no recognized intent
   */
  private handleNoIntent(
    witResponse: WitResponse,
    soulprint?: SoulprintState
  ): string {
    const emotion: EmotionalState =
      witResponse.emotion || {
        valence: 0,
        arousal: 0,
        dominance: 0,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      };

    // Different responses based on emotional state
    if (emotion.valence < -0.5) {
      return this.toneEngine.adjustTone(
        'I sense you might be frustrated. Could you try rephrasing? I want to help.',
        emotion,
        soulprint
      );
    }

    if (emotion.cognitiveLoad > 0.7) {
      return this.toneEngine.adjustTone(
        'That might be complex. Could you simplify or break it down?',
        {
          valence: 0.3,
          arousal: -0.5,
          dominance: -0.3,
          cognitiveLoad: 0.7,
          emotionalEntropy: 0.2,
        },
        soulprint
      );
    }

    return this.toneEngine.adjustTone(
      "I didn't quite catch that. Could you rephrase or provide more details?",
      emotion,
      soulprint
    );
  }
}

// Type Definitions ================================================

export interface WitResponse {
  text: string;
  intents: WitIntent[];
  entities: Record<string, WitEntity[]>;
  traits: Record<string, WitTrait[]>;
  confidence: number;
  context: Record<string, any>;
  emotion?: EmotionalState;
  raw?: any;
  isFallback?: boolean;
}

export interface WitIntent {
  id: string;
  name: string;
  confidence: number;
}

export interface WitEntity {
  id: string;
  name: string;
  value: string;
  confidence: number;
}

export interface WitTrait {
  id: string;
  value: string;
  confidence: number;
}

// Neurodiverse Profile Utilities ==================================

/**
 * Creates resonance weights for ADHD users
 */
export function adhdResonanceWeights(): ResonanceVector {
  return DEFAULT_RESONANCE_WEIGHTS.ADHD;
}

/**
 * Creates resonance weights for dyslexic users
 */
export function dyslexiaResonanceWeights(): ResonanceVector {
  return DEFAULT_RESONANCE_WEIGHTS.DYSLEXIA;
}

/**
 * Creates resonance weights for autistic users
 */
export function autismResonanceWeights(): ResonanceVector {
  return DEFAULT_RESONANCE_WEIGHTS.AUTISM;
}

// Test Utilities ==================================================

export const TestWitTools = {
  mockWitResponse: (): WitResponse => ({
    text: 'Book a flight to Paris',
    intents: [{ id: 'booking', name: 'booking', confidence: 0.95 }],
    entities: {
      location: [
        {
          id: 'paris',
          name: 'location',
          value: 'Paris',
          confidence: 0.98,
        },
      ],
    },
    traits: {},
    confidence: 0.93,
    context: {},
    emotion: {
      valence: 0.6,
      arousal: 0.4,
      dominance: 0.3,
      cognitiveLoad: 0.2,
      emotionalEntropy: 0.1,
    },
  }),

  mockFallbackResponse: (text: string): WitResponse => ({
    text,
    intents: [{ id: 'fallback_search', name: 'search', confidence: 0.7 }],
    entities: {},
    traits: {},
    confidence: 0.7,
    context: {},
    isFallback: true,
  }),

  createTestService: (token: string = 'test_token') => new WitService(token),
};
