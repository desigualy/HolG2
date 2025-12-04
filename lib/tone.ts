// lib/tone.ts
import { EmotionalState, ToneProfile } from '@/types/emotional';
import { ResonanceVector, SoulprintState } from '@/types/soulprint';
import { applyCognitiveLoadScaling } from '@/lib/cognitive/loadScaling';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { emotionalTruncate } from '@/lib/utils';

// Base emotional lexicon with VAD (Valence, Arousal, Dominance) scores
const EMOTIONAL_LEXICON: Record<string, [number, number, number]> = {
  // Positive valence
  wonderful: [0.9, 0.7, 0.6],
  excellent: [0.8, 0.6, 0.7],
  pleased: [0.7, 0.4, 0.5],
  good: [0.6, 0.3, 0.4],
  fine: [0.4, 0.1, 0.3],

  // Negative valence
  terrible: [-0.9, -0.7, -0.8],
  horrible: [-0.8, -0.8, -0.7],
  upset: [-0.7, -0.6, -0.5],
  bad: [-0.6, -0.4, -0.4],
  poor: [-0.4, -0.2, -0.3],

  // High arousal
  excited: [0.7, 0.9, 0.7],
  thrilled: [0.8, 0.8, 0.6],
  anxious: [-0.6, 0.8, -0.5],
  frantic: [-0.5, 0.9, -0.6],

  // Low arousal
  calm: [0.6, -0.7, 0.5],
  peaceful: [0.7, -0.8, 0.4],
  bored: [-0.3, -0.6, -0.4],
  tired: [-0.4, -0.7, -0.5],

  // High dominance
  confident: [0.7, 0.5, 0.9],
  powerful: [0.6, 0.6, 0.8],
  incontrol: [0.5, 0.4, 0.7],

  // Low dominance
  helpless: [-0.7, -0.6, -0.8],
  vulnerable: [-0.6, -0.5, -0.7],
  submissive: [-0.4, -0.3, -0.6],
};

// Neurodiverse communication parameters
const NEURODIVERSE_PARAMS = {
  maxSentenceLength: 18,
  idealReadingLevel: 6,
  maxCognitiveLoad: 0.7,
  pauseFactor: 0.4,
  personalizationWeight: 0.85,
  simplicityThreshold: 0.65,
};

type EmotionalQuadrant =
  | 'positiveCalm'
  | 'positiveEnergetic'
  | 'negativeCalm'
  | 'negativeEnergetic';

/**
 * Core Tone Analysis and Adjustment Service
 */
export class ToneEngine {
  constructor() {}

  /**
   * Lightweight resonance application – replaces external ResonanceCalculator
   */
  private applyResonanceToTone(
    base: [number, number, number],
    resonanceVector: ResonanceVector | undefined,
  ): [number, number, number] {
    if (!resonanceVector) return base;

    const strength = Math.min(
      1,
      Math.sqrt(
        resonanceVector[0] ** 2 +
          resonanceVector[1] ** 2 +
          resonanceVector[2] ** 2,
      ),
    );

    const weight = 0.3 * strength; // how much to lean towards user resonance
    return [
      base[0] * (1 - weight) + resonanceVector[0] * weight,
      base[1] * (1 - weight) + resonanceVector[1] * weight,
      base[2] * (1 - weight) + resonanceVector[2] * weight,
    ];
  }

  /**
   * Analyzes text for emotional tone and cognitive load
   */
  analyzeTone(text: string, soulprint?: SoulprintState): ToneProfile {
    const words = text.toLowerCase().match(/\b(\w+)\b/g) || [];
    const wordCount = words.length;

    if (wordCount === 0) {
      return {
        valence: 0,
        arousal: 0,
        dominance: 0,
        cognitiveLoad: 0,
        emotionalEntropy: 0,
        sentenceComplexity: 0,
        neurodiverseFriendly: true,
      };
    }

    // Calculate base emotional scores
    let valenceSum = 0;
    let arousalSum = 0;
    let dominanceSum = 0;
    let matchedWords = 0;

    for (const word of words) {
      const scores = EMOTIONAL_LEXICON[word];
      if (scores) {
        valenceSum += scores[0];
        arousalSum += scores[1];
        dominanceSum += scores[2];
        matchedWords++;
      }
    }

    // Calculate emotional metrics
    const baseValence = matchedWords > 0 ? valenceSum / matchedWords : 0;
    const baseArousal = matchedWords > 0 ? arousalSum / matchedWords : 0;
    const baseDominance = matchedWords > 0 ? dominanceSum / matchedWords : 0;

    // Calculate text complexity metrics
    const sentenceCount = (text.match(/[.!?]+/g) || []).length || 1;
    const avgSentenceLength = wordCount / sentenceCount;
    const readingComplexity = Math.min(1, avgSentenceLength / 25);

    // Calculate emotional entropy (variability in emotional signals)
    const emotionalEntropy = this.calculateEmotionalEntropy(words);

    // Apply soulprint resonance if available
    const resonanceVector = soulprint?.resonanceVector || [0, 0, 0];
    const [valence, arousal, dominance] = this.applyResonanceToTone(
      [baseValence, baseArousal, baseDominance],
      resonanceVector,
    );

    // Calculate cognitive load
    const cognitiveLoad = this.calculateCognitiveLoad(
      readingComplexity,
      emotionalEntropy,
      avgSentenceLength,
      soulprint?.cognitivePatterns || [],
    );

    // Determine neurodiverse compatibility
    const neurodiverseFriendly =
      cognitiveLoad < NEURODIVERSE_PARAMS.maxCognitiveLoad &&
      avgSentenceLength <= NEURODIVERSE_PARAMS.maxSentenceLength;

    return {
      valence,
      arousal,
      dominance,
      cognitiveLoad,
      emotionalEntropy,
      sentenceComplexity: readingComplexity,
      neurodiverseFriendly,
    };
  }

  /**
   * Adjusts text tone based on target emotional profile
   */
  adjustTone(
    text: string,
    targetProfile: EmotionalState,
    soulprint?: SoulprintState,
  ): string {
    const currentTone = this.analyzeTone(text, soulprint);
    const sentences = text.split(/(?<=[.!?])\s+/);
    let adjustedText = '';

    for (let sentence of sentences) {
      // Apply emotional adjustments
      sentence = this.adjustEmotionalTone(sentence, currentTone, targetProfile);

      // Apply neurodiverse optimizations
      sentence = this.optimizeForNeurodiversity(
        sentence,
        soulprint?.cognitivePatterns || [],
      );

      // Apply personal resonance if available
      if (soulprint) {
        sentence = this.applyPersonalResonance(
          sentence,
          soulprint.resonanceVector,
        );
      }

      adjustedText += sentence + ' ';
    }

    return this.applyPacing(adjustedText.trim(), targetProfile.arousal);
  }

  /**
   * Generates emotionally appropriate responses based on context
   */
  generateResponse(
    context: string,
    userTone: ToneProfile,
    soulprint?: SoulprintState,
  ): string {
    // Base responses for different emotional quadrants
    const responseMap: Record<EmotionalQuadrant, string[]> = {
      positiveCalm: [
        "I'm glad to hear that. Would you like me to help with anything else?",
        "That's wonderful news. How can I assist you further?",
        "Pleased to hear things are going well. What's next for you?",
      ],
      positiveEnergetic: [
        'Fantastic! Let\'s build on this positive energy - what would you like to do next?',
        'Terrific! Where shall we direct this enthusiasm?',
        "Awesome! What's the next exciting step?",
      ],
      negativeCalm: [
        "I'm here to help. Let's take this step by step together.",
        "Let's approach this calmly. What support do you need right now?",
        "I understand this might be difficult. We'll go at your pace.",
      ],
      negativeEnergetic: [
        'Let\'s channel this energy into solutions. What do you need most urgently?',
        'I hear your concern. Let\'s focus on resolving this together.',
        'This seems important. Let\'s address it directly and carefully.',
      ],
    };

    // Determine emotional quadrant
    let quadrant: EmotionalQuadrant;
    if (userTone.valence >= 0) {
      quadrant = userTone.arousal >= 0 ? 'positiveEnergetic' : 'positiveCalm';
    } else {
      quadrant = userTone.arousal >= 0 ? 'negativeEnergetic' : 'negativeCalm';
    }

    // Select base response
    const responses = responseMap[quadrant];
    const baseResponse = responses[Math.floor(Math.random() * responses.length)];

    // Adjust based on cognitive load
    let response = baseResponse;
    if (userTone.cognitiveLoad > NEURODIVERSE_PARAMS.maxCognitiveLoad) {
      response = this.simplifyResponse(response);
    }

    // Apply personalization
    if (soulprint && Math.random() < NEURODIVERSE_PARAMS.personalizationWeight) {
      response = this.personalizeResponse(response, soulprint);
    }

    return this.adjustTone(
      response,
      {
        valence: userTone.valence * 0.7, // Partially mirror user tone
        arousal: userTone.arousal * 0.5, // Slightly calmer than user
        dominance: -0.2, // Slightly submissive position
        cognitiveLoad: 0,
        emotionalEntropy: 0,
      },
      soulprint,
    );
  }

  /**
   * Calculates cognitive load based on text complexity
   */
  private calculateCognitiveLoad(
    complexity: number,
    entropy: number,
    sentenceLength: number,
    cognitivePatterns: number[],
  ): number {
    // Base cognitive load calculation
    let load = complexity * 0.6 + entropy * 0.4;

    // Adjust for sentence length
    const lengthFactor = Math.min(
      1,
      sentenceLength / NEURODIVERSE_PARAMS.maxSentenceLength,
    );
    load = load * 0.7 + lengthFactor * 0.3;

    // Apply historical cognitive patterns if available
    if (cognitivePatterns.length > 0) {
      const avgPattern =
        cognitivePatterns.reduce((a, b) => a + b, 0) / cognitivePatterns.length;
      load = load * 0.8 + avgPattern * 0.2;
    }

    return Math.min(1, Math.max(0, load));
  }

  /**
   * Calculates emotional entropy in text
   */
  private calculateEmotionalEntropy(words: string[]): number {
    const emotionCounts: Record<string, number> = {};
    let totalEmotionalWords = 0;

    for (const word of words) {
      if (EMOTIONAL_LEXICON[word]) {
        totalEmotionalWords++;
        const category = this.getEmotionCategory(EMOTIONAL_LEXICON[word]);
        emotionCounts[category] = (emotionCounts[category] || 0) + 1;
      }
    }

    if (totalEmotionalWords === 0) return 0;

    let entropy = 0;
    for (const category in emotionCounts) {
      const probability = emotionCounts[category] / totalEmotionalWords;
      entropy -= probability * Math.log2(probability);
    }

    // Normalize entropy (max possible is log2(number of categories))
    return entropy / Math.log2(Object.keys(emotionCounts).length || 1);
  }

  /**
   * Adjusts emotional tone of a sentence
   */
  private adjustEmotionalTone(
    sentence: string,
    currentTone: ToneProfile,
    targetProfile: EmotionalState,
  ): string {
    const words = sentence.split(/\b/);
    let adjustedSentence = '';
    const replacements: Record<string, string> = {};

    // Identify replacement candidates
    for (let i = 0; i < words.length; i++) {
      const word = words[i].toLowerCase();
      if (EMOTIONAL_LEXICON[word]) {
        const currentScore = EMOTIONAL_LEXICON[word];
        const bestMatch = this.findEmotionalSynonym(
          word,
          currentScore,
          targetProfile,
        );

        if (bestMatch && bestMatch !== word) {
          // Preserve original capitalization
          replacements[words[i]] = this.preserveCase(words[i], bestMatch);
        }
      }
    }

    // Apply replacements
    for (let i = 0; i < words.length; i++) {
      adjustedSentence += replacements[words[i]] || words[i];
    }

    return adjustedSentence;
  }

  /**
   * Finds emotionally appropriate synonyms
   */
  private findEmotionalSynonym(
    word: string,
    currentScore: [number, number, number],
    target: EmotionalState,
  ): string | null {
    // In a real implementation, this would use a comprehensive synonym database
    const SYNONYM_DB: Record<string, string[]> = {
      bad: ['poor', 'unfavorable', 'negative', 'suboptimal'],
      good: ['fine', 'positive', 'satisfactory', 'pleasing'],
      happy: ['pleased', 'content', 'delighted', 'joyful'],
      sad: ['unhappy', 'down', 'disappointed', 'melancholy'],
    };

    const candidates = SYNONYM_DB[word] || [];
    let bestMatch = word;
    let bestScore = this.calculateEmotionalFit(currentScore, target);

    for (const candidate of candidates) {
      const candidateScore = EMOTIONAL_LEXICON[candidate] || [0, 0, 0];
      const fitScore = this.calculateEmotionalFit(candidateScore, target);

      if (fitScore < bestScore) {
        bestMatch = candidate;
        bestScore = fitScore;
      }
    }

    return bestMatch;
  }

  /**
   * Calculates emotional fit score (lower is better)
   */
  private calculateEmotionalFit(
    [v, a, d]: [number, number, number],
    target: EmotionalState,
  ): number {
    const vDiff = Math.abs(v - target.valence);
    const aDiff = Math.abs(a - target.arousal);
    const dDiff = Math.abs(d - target.dominance);
    return Math.sqrt(vDiff ** 2 + aDiff ** 2 + dDiff ** 2);
  }

  /**
   * Optimizes text for neurodiverse users
   */
  private optimizeForNeurodiversity(
    text: string,
    cognitivePatterns: number[],
  ): string {
    let optimized = text;

    // Simplify complex sentences
    if (this.requiresSimplification(text, cognitivePatterns)) {
      optimized = this.simplifySentence(optimized);
    }

    // Add pacing indicators
    optimized = this.addPacingIndicators(optimized);

    // Apply emotional truncation if needed
    const complexity =
      optimized.split(' ').length / NEURODIVERSE_PARAMS.maxSentenceLength;
    if (complexity > 0.8) {
      optimized = emotionalTruncate(
        optimized,
        NEURODIVERSE_PARAMS.maxSentenceLength,
      );
    }

    return optimized;
  }

  /**
   * Applies personal resonance to text
   */
  private applyPersonalResonance(
    text: string,
    resonanceVector: ResonanceVector,
  ): string {
    const resonanceStrength = Math.sqrt(
      resonanceVector[0] ** 2 +
        resonanceVector[1] ** 2 +
        resonanceVector[2] ** 2,
    );

    if (resonanceStrength > 0.5) {
      return text.replace(/\b(I|we)\b/gi, match =>
        match.toLowerCase() === 'i' ? 'you' : 'your group',
      );
    }
    return text;
  }

  /**
   * Adds neurodiverse-friendly pacing indicators
   */
  private addPacingIndicators(text: string): string {
    const pausePoints = [',', ';', '.', '!', '?'];
    const words = text.split(' ');

    if (words.length < 8) return text;

    const pausePosition = Math.max(
      3,
      Math.floor(words.length * NEURODIVERSE_PARAMS.pauseFactor),
    );

    if (
      pausePosition < words.length - 2 &&
      !pausePoints.some(p => words[pausePosition].endsWith(p))
    ) {
      words[pausePosition] += ',';
    }

    return words.join(' ');
  }

  /**
   * Applies appropriate pacing to text
   */
  private applyPacing(text: string, arousal: number): string {
    // Higher arousal = faster pacing
    const pauseMultiplier = 1.5 - Math.abs(arousal);
    const sentences = text.split(/(?<=[.!?])\s+/);

    return sentences
      .map(sentence => {
        const words = sentence.split(' ');
        if (words.length < 6) return sentence;

        // Calculate pause position
        const pausePosition = Math.max(
          3,
          Math.floor(
            words.length *
              pauseMultiplier *
              NEURODIVERSE_PARAMS.pauseFactor,
          ),
        );

        if (
          pausePosition < words.length - 1 &&
          !words[pausePosition].endsWith(',')
        ) {
          words[pausePosition] += ',';
        }

        return words.join(' ');
      })
      .join(' ');
  }

  /**
   * Simplifies responses for high cognitive load situations
   */
  private simplifyResponse(response: string): string {
    const SIMPLIFICATION_RULES: [RegExp, string][] = [
      [/\bwould you like me to\b/gi, 'should I'],
      [/\bhow can I assist you\b/gi, 'what help'],
      [/\bpleased to hear\b/gi, 'glad'],
      [/\bwhat would you like to do next\b/gi, 'next step?'],
      [/\bwhere shall we direct this\b/gi, 'what now?'],
      [/\blet's approach this calmly\b/gi, "let's proceed"],
      [/\bwhat support do you need\b/gi, 'what help?'],
      [/\bchannel this energy into solutions\b/gi, 'solve this'],
      [/\bfocus on resolving this together\b/gi, 'fix this'],
    ];

    let simplified = response;
    for (const [pattern, replacement] of SIMPLIFICATION_RULES) {
      simplified = simplified.replace(pattern, replacement);
    }

    // Ensure sentence length is appropriate
    if (
      simplified.split(' ').length >
      NEURODIVERSE_PARAMS.maxSentenceLength
    ) {
      simplified = emotionalTruncate(
        simplified,
        NEURODIVERSE_PARAMS.maxSentenceLength,
      );
    }

    return simplified;
  }

  /**
   * Personalizes responses based on soulprint
   */
  private personalizeResponse(
    response: string,
    soulprint: SoulprintState,
  ): string {
    const lastPositive = soulprint.emotionalHistory
      ?.filter((e: any) => e.state?.valence > 0.5)
      .pop();

    if (lastPositive) {
      return response.replace(
        /\b(glad|pleased|happy)\b/i,
        'delighted',
      );
    }

    return response;
  }

  /**
   * Checks if sentence requires simplification
   */
  private requiresSimplification(
    text: string,
    cognitivePatterns: number[],
  ): boolean {
    const words = text.split(' ');
    const complexity =
      words.length / NEURODIVERSE_PARAMS.maxSentenceLength;

    if (complexity > 0.8) return true;

    if (cognitivePatterns.length > 0) {
      const avgLoad =
        cognitivePatterns.reduce((a, b) => a + b, 0) /
        cognitivePatterns.length;
      return (
        complexity >
        (1 - avgLoad) * NEURODIVERSE_PARAMS.simplicityThreshold
      );
    }

    return complexity > NEURODIVERSE_PARAMS.simplicityThreshold;
  }

  /**
   * Simplifies complex sentences
   */
  private simplifySentence(sentence: string): string {
    const SIMPLIFICATION_RULES: [RegExp, string][] = [
      [/, which /g, '. This '],
      [/, and /g, '. '],
      [/, but /g, '. '],
      [/\bbecause\b/g, '. Since'],
      [/; however, /g, '. But '],
      [/ in order to /g, ' to '],
      [/ it is important that /g, ' '],
      [/ as well as /g, ' and '],
    ];

    let simplified = sentence;
    for (const [pattern, replacement] of SIMPLIFICATION_RULES) {
      simplified = simplified.replace(pattern, replacement);
    }

    const clauses = simplified.split(/[,;]/);
    if (clauses.length > 2) {
      simplified = clauses.slice(0, 2).join('. ') + '.';
    }

    return simplified;
  }

  /**
   * Categorizes emotions for entropy calculation
   */
  private getEmotionCategory([v, a, d]: [number, number, number]): string {
    if (v > 0.5) return a > 0 ? 'excited' : 'content';
    if (v < -0.5) return a > 0 ? 'distressed' : 'depressed';
    if (a > 0.5) return 'aroused';
    if (a < -0.5) return 'calm';
    if (d > 0.5) return 'confident';
    if (d < -0.5) return 'submissive';
    return 'neutral';
  }

  /**
   * Preserves original word casing in replacements
   */
  private preserveCase(original: string, replacement: string): string {
    if (original === original.toUpperCase()) {
      return replacement.toUpperCase();
    }
    if (original[0] === original[0].toUpperCase()) {
      return (
        replacement.charAt(0).toUpperCase() + replacement.slice(1)
      );
    }
    return replacement;
  }

  /**
   * No-op reset hook for test harnesses and external callers
   */
  reset(): void {
    // ToneEngine is currently stateless – nothing to reset yet.
  }
}

// Utility Functions ===============================================

/**
 * Creates a default tone profile for neutral communication
 */
export function createNeutralTone(): EmotionalState {
  return {
    valence: 0.1,
    arousal: -0.3,
    dominance: -0.2,
    cognitiveLoad: 0,
    emotionalEntropy: 0,
  };
}

/**
 * Creates a calming tone profile for distressed users
 */
export function createCalmingTone(): EmotionalState {
  return {
    valence: 0.3,
    arousal: -0.7,
    dominance: -0.4,
    cognitiveLoad: 0.2,
    emotionalEntropy: 0.1,
  };
}

// Test Utilities ==================================================

// Always exported; only actually used in tests.
// Safe for prod as long as ToneEngine is defined above.
export const TestToneTools = {
  createTestEngine: () => new ToneEngine(),

  analyzeText: (engine: ToneEngine, text: string) =>
    engine.analyzeTone(text),

  resetEngine: (engine: ToneEngine) => engine.reset(),
};
