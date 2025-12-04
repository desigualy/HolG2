// utils/truncate.ts

/**
 * Neurodiversity-Aware Text Truncation System
 * Hardened with emotional resonance preservation and cognitive load management
 */

// Local structural types instead of importing value-like symbols

export type EmotionalState =
  | 'SERENE'
  | 'TRUSTING'
  | 'ANXIOUS'
  | 'OVERWHELMED'
  | 'FATIGUED'
  | string;

export type EmotionalVector = [number, number, number];

export type CognitiveLoadLevel =
  | 'Calm'
  | 'Balanced'
  | 'Strained'
  | 'Overload'
  | string;

export interface ResonanceCache {
  set(
    key: string,
    value: any,
    retention?: number,
    vector?: EmotionalVector
  ): void;
}

// Emotional word weights
const EMOTIONAL_LEXICON: Record<string, { weight: number; category: string }> = {
  // Positive emotions
  love: { weight: 0.9, category: 'positive' },
  joy: { weight: 0.8, category: 'positive' },
  happy: { weight: 0.7, category: 'positive' },
  wonderful: { weight: 0.8, category: 'positive' },
  excellent: { weight: 0.75, category: 'positive' },

  // Negative emotions
  hate: { weight: 0.9, category: 'negative' },
  angry: { weight: 0.85, category: 'negative' },
  sad: { weight: 0.8, category: 'negative' },
  terrible: { weight: 0.85, category: 'negative' },
  awful: { weight: 0.9, category: 'negative' },

  // Intensifiers
  very: { weight: 0.4, category: 'intensifier' },
  extremely: { weight: 0.5, category: 'intensifier' },
  absolutely: { weight: 0.6, category: 'intensifier' },
};

// Neurodiverse truncation profiles
const NEURO_TRUNCATION_PROFILES = {
  dyslexia: {
    minChunkSize: 4,
    maxLineBreaks: 2,
    preservePunctuation: true,
    suffix: '…',
  },
  adhd: {
    minChunkSize: 6,
    maxLineBreaks: 1,
    preservePunctuation: false,
    suffix: ' [more]',
  },
  autism: {
    minChunkSize: 8,
    maxLineBreaks: 3,
    preservePunctuation: true,
    suffix: '…',
  },
  default: {
    minChunkSize: 5,
    maxLineBreaks: 2,
    preservePunctuation: true,
    suffix: '…',
  },
};

// Truncation options
export interface TruncateOptions {
  maxLength: number;
  cognitiveLoad?: CognitiveLoadLevel;
  emotionalState?: EmotionalState;
  emotionalVector?: EmotionalVector;
  neuroProfile?: 'dyslexia' | 'adhd' | 'autism' | 'default';
  preserveSentiment?: boolean;
  resonanceCache?: ResonanceCache;
  suffix?: string;
}

// Truncation result
export interface TruncateResult {
  truncated: string;
  originalLength: number;
  truncatedLength: number;
  emotionalWeightPreserved: number;
  wasTruncated: boolean;
}

/**
 * Neurodiversity-aware text truncation
 */
export function neuroTruncate(
  text: string,
  options: TruncateOptions
): TruncateResult {
  const {
    maxLength,
    cognitiveLoad = 'Balanced',
    emotionalState = 'SERENE',
    emotionalVector = [0, 0, 0],
    neuroProfile = 'default',
    preserveSentiment = true,
    resonanceCache,
    suffix,
  } = options;

  // Adjust maxLength based on cognitive load
  const effectiveMaxLength = applyCognitiveAdjustment(
    maxLength,
    cognitiveLoad
  );

  // Return early if no truncation needed
  if (text.length <= effectiveMaxLength) {
    return {
      truncated: text,
      originalLength: text.length,
      truncatedLength: text.length,
      emotionalWeightPreserved: 1,
      wasTruncated: false,
    };
  }

  // Get neurodiverse truncation profile
  const profile =
    NEURO_TRUNCATION_PROFILES[neuroProfile] ||
    NEURO_TRUNCATION_PROFILES.default;

  // Split into chunks based on neuroprofile
  const chunks = neuroChunkText(text, profile);

  // Process chunks for emotional resonance
  const processedChunks = processChunks(
    chunks,
    effectiveMaxLength,
    emotionalState,
    emotionalVector,
    preserveSentiment,
    profile,
    resonanceCache
  );

  // Reconstruct text
  const reconstructed = reconstructText(processedChunks, profile);

  // Final truncation if still over length
  let finalText = reconstructed;
  if (reconstructed.length > effectiveMaxLength) {
    finalText = safeTruncate(
      reconstructed,
      effectiveMaxLength,
      profile,
      suffix
    );
  }

  // Calculate emotional weight preservation
  const originalWeight = calculateEmotionalWeight(text);
  const finalWeight = calculateEmotionalWeight(finalText);
  const emotionalWeightPreserved =
    originalWeight > 0 ? finalWeight / originalWeight : 1;

  return {
    truncated: finalText,
    originalLength: text.length,
    truncatedLength: finalText.length,
    emotionalWeightPreserved,
    wasTruncated: true,
  };
}

// Apply cognitive load adjustments
function applyCognitiveAdjustment(
  maxLength: number,
  cognitiveLoad?: CognitiveLoadLevel
): number {
  switch (cognitiveLoad) {
    case 'Overload':
    case 'overload':
      return Math.max(20, maxLength * 0.6);
    case 'Strained':
    case 'strained':
      return Math.max(40, maxLength * 0.8);
    case 'Calm':
    case 'calm':
      return Math.min(maxLength * 1.2, maxLength + 100);
    case 'Balanced':
    case 'balanced':
    default:
      return maxLength;
  }
}

// Neurodiverse text chunking
function neuroChunkText(
  text: string,
  profile: (typeof NEURO_TRUNCATION_PROFILES)['default']
): string[] {
  // First split by sentences to preserve meaning
  const sentenceRegex = /[.!?;]\s+|\n+/;
  let chunks = text.split(sentenceRegex);

  // Further split long sentences based on neuroprofile
  chunks = chunks.flatMap(chunk => {
    if (chunk.length <= profile.minChunkSize * 3) return chunk;

    // Split by commas and conjunctions
    const subChunks = chunk.split(/(,|\s+and\s+|\s+but\s+|\s+or\s+)/);

    // Recombine small chunks
    const recombined: string[] = [];
    let current = '';
    for (const sub of subChunks) {
      if (current.length + sub.length <= profile.minChunkSize) {
        current += sub;
      } else {
        if (current) recombined.push(current);
        current = sub;
      }
    }
    if (current) recombined.push(current);

    return recombined;
  });

  return chunks.filter(chunk => chunk.trim().length > 0);
}

// Emotionally-aware chunk processing
function processChunks(
  chunks: string[],
  maxLength: number,
  emotionalState: EmotionalState,
  emotionalVector: EmotionalVector,
  preserveSentiment: boolean,
  profile: (typeof NEURO_TRUNCATION_PROFILES)['default'],
  cache?: ResonanceCache
): string[] {
  let remainingLength = maxLength;
  const processed: string[] = [];

  // Score chunks by emotional significance
  const scoredChunks = chunks.map(chunk => ({
    chunk,
    weight: calculateEmotionalWeight(chunk),
    length: chunk.length,
  }));

  // Sort by emotional relevance to current state
  if (preserveSentiment) {
    scoredChunks.sort((a, b) => {
      const aMatch = emotionalMatch(a.chunk, emotionalState, emotionalVector);
      const bMatch = emotionalMatch(b.chunk, emotionalState, emotionalVector);
      return bMatch - aMatch;
    });
  } else {
    // Sort by emotional weight alone
    scoredChunks.sort((a, b) => b.weight - a.weight);
  }

  // Select chunks based on emotional priority
  for (const { chunk, weight, length } of scoredChunks) {
    if (length <= remainingLength) {
      processed.push(chunk);
      remainingLength -= length;
      if (cache) {
        cache.set(
          `chunk:${hash(chunk)}`,
          { chunk, weight },
          0.6,
          emotionalVector
        );
      }
    } else if (remainingLength > 10) {
      const partial = safeTruncate(chunk, remainingLength, profile);
      if (partial.length > 5) {
        processed.push(partial);
        remainingLength -= partial.length;
      }
    }

    if (remainingLength <= 0) break;
  }

  // Restore original order of preserved chunks
  const chunkSet = new Set(processed);
  return chunks.filter(chunk => chunkSet.has(chunk));
}

// Calculate emotional weight of text
function calculateEmotionalWeight(text: string): number {
  const words = text.toLowerCase().split(/[^\w']+/);
  let totalWeight = 0;

  for (const word of words) {
    const cleanWord = word.replace(/[^a-z]/g, '');
    if (EMOTIONAL_LEXICON[cleanWord]) {
      totalWeight += EMOTIONAL_LEXICON[cleanWord].weight;
    }
  }

  return totalWeight;
}

// Calculate emotional match to current state
function emotionalMatch(
  text: string,
  state: EmotionalState,
  vector: EmotionalVector
): number {
  const words = text.toLowerCase().split(/[^\w']+/);
  let matchScore = 0;

  for (const word of words) {
    const cleanWord = word.replace(/[^a-z]/g, '');
    const emotion = EMOTIONAL_LEXICON[cleanWord];
    if (emotion) {
      if (
        (state === 'SERENE' || state === 'TRUSTING') &&
        emotion.category === 'positive'
      ) {
        matchScore += 1.5;
      } else if (
        (state === 'ANXIOUS' || state === 'OVERWHELMED') &&
        emotion.category === 'negative'
      ) {
        matchScore += 1.2;
      } else {
        matchScore += 0.5;
      }
    }
  }

  const magnitude = Math.sqrt(
    vector[0] ** 2 + vector[1] ** 2 + vector[2] ** 2
  );
  return matchScore * (1 + magnitude);
}

// Safe truncation at word boundaries
function safeTruncate(
  text: string,
  maxLength: number,
  profile: (typeof NEURO_TRUNCATION_PROFILES)['default'],
  customSuffix?: string
): string {
  if (text.length <= maxLength) return text;

  let truncPoint = Math.min(maxLength - 1, text.length - 1);
  while (truncPoint > 0 && !isTruncationSafe(text, truncPoint, profile)) {
    truncPoint--;
  }

  const suffix = customSuffix || profile.suffix;
  const suffixLength = suffix.length;

  let truncated = text.substring(0, truncPoint);
  if (truncated.length + suffixLength > maxLength) {
    truncated = text.substring(0, Math.max(0, truncPoint - suffixLength));
  }

  return truncated + suffix;
}

// Check if truncation position is safe
function isTruncationSafe(
  text: string,
  position: number,
  _profile: (typeof NEURO_TRUNCATION_PROFILES)['default']
): boolean {
  if (/\w/.test(text[position]) && /\w/.test(text[position + 1])) {
    return false;
  }

  const char = text[position];
  const nextChar = text[position + 1];

  if (/\s/.test(char)) return true;

  if (/[.,;:!?]/.test(char) && (position === text.length - 1 || /\s/.test(nextChar))) {
    return true;
  }

  if (position > 0 && /[.,;:!?]/.test(nextChar) && !/\w/.test(char)) {
    return true;
  }

  return false;
}

// Reconstruct text from chunks with neurodiverse formatting
function reconstructText(
  chunks: string[],
  profile: (typeof NEURO_TRUNCATION_PROFILES)['default']
): string {
  let reconstructed = '';
  let lineBreakCount = 0;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];

    if (reconstructed) {
      if (
        lineBreakCount < profile.maxLineBreaks &&
        chunk.length > profile.minChunkSize * 2
      ) {
        reconstructed += '\n';
        lineBreakCount++;
      } else if (profile.preservePunctuation) {
        if (chunk.startsWith(',') || chunk.startsWith(';')) {
          // no extra punctuation
        } else if (i < chunks.length - 1 && !/[.!?]$/.test(reconstructed)) {
          reconstructed += '; ';
        } else {
          reconstructed += ' ';
        }
      } else {
        reconstructed += ' ';
      }
    }

    reconstructed += chunk;
  }

  return reconstructed;
}

// Simple hash for caching
function hash(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return Math.abs(hash).toString(16);
}

// Additional utility for sensitive content handling
export function protectSensitiveContent(
  text: string,
  emotionalState: EmotionalState
): string {
  if (emotionalState === 'ANXIOUS' || emotionalState === 'OVERWHELMED') {
    return text
      .replace(
        /\b(emergency|urgent|critical|immediately)\b/gi,
        'important'
      )
      .replace(
        /\b(crisis|disaster|accident)\b/gi,
        'situation'
      )
      .replace(/\!{2,}/g, '.');
  }

  if (emotionalState === 'FATIGUED') {
    return text
      .replace(
        /\b(complicated?|complex|difficult|challenging)\b/gi,
        ''
      )
      .replace(/\s{2,}/g, ' ');
  }

  return text;
}

// Batch processing for multiple texts
export function neuroTruncateBatch(
  texts: string[],
  options: TruncateOptions
): {
  results: TruncateResult[];
  totalPreserved: number;
  avgEmotionalWeight: number;
} {
  const results: TruncateResult[] = [];
  let totalEmotionalWeight = 0;
  let totalPreserved = 0;

  for (const text of texts) {
    const result = neuroTruncate(text, options);
    results.push(result);
    totalEmotionalWeight += result.emotionalWeightPreserved;
    if (!result.wasTruncated) totalPreserved++;
  }

  return {
    results,
    totalPreserved,
    avgEmotionalWeight:
      texts.length > 0 ? totalEmotionalWeight / texts.length : 0,
  };
}
