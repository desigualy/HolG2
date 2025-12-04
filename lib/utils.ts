// lib/utils.ts
import { EmotionalState, ToneProfile } from '@/types/emotional';
import { ResonanceVector } from '@/types/soulprint';
import { VoiceCommand } from '@/types/voice';
import { neurodiverseTime } from '@/utils/neurodiverseTime';
import { v5 as uuidv5, v4 as uuidv4 } from 'uuid';

// Constants for neurodiverse design
const DYSLEXIA_FRIENDLY_FONT = 'OpenDyslexic, sans-serif';
const MAX_COGNITIVE_LOAD = 0.7;
const COLOR_CONTRAST_RATIO = 4.5;

export function cn(
  ...inputs: Array<
    string | number | null | undefined | false | Record<string, boolean | null | undefined>
  >
): string {
  const classes: string[] = [];

  for (const input of inputs) {
    // skip null/undefined/false, allow 0
    if (!input && input !== 0) continue;

    if (typeof input === 'string' || typeof input === 'number') {
      classes.push(String(input));
    } else if (typeof input === 'object') {
      for (const [key, value] of Object.entries(input)) {
        if (value) {
          classes.push(key);
        }
      }
    }
  }

  return classes.join(' ');
}


/**
 * SAFE DATA UTILS =================================================
 * Error-protected data manipulation functions
 */

/**
 * Safe JSON parsing with error recovery
 */
export function safeParse<T>(json: string, fallback: T): T {
  try {
    const parsed = JSON.parse(json);
    return parsed as T;
  } catch (error) {
    console.error('JSON parse error', error);
    return fallback;
  }
}

/**
 * Safe JSON stringification with circular reference handling
 */
export function safeStringify(data: unknown): string {
  const seen = new WeakSet();
  return JSON.stringify(data, (key, value) => {
    if (typeof value === 'object' && value !== null) {
      if (seen.has(value)) return '[Circular]';
      seen.add(value);
    }
    return value;
  });
}

/**
 * Deep object cloning with emotional state preservation
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;

  if (obj instanceof Date) return new Date(obj.getTime()) as unknown as T;
  if (Array.isArray(obj)) return obj.map(item => deepClone(item)) as unknown as T;

  const clone: Record<string, unknown> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      clone[key] = deepClone(obj[key as keyof T]);
    }
  }
  return clone as T;
}

/**
 * NEURODIVERSE TIME UTILS =========================================
 * Time functions designed for reduced cognitive load
 */

/**
 * Formats time in neurodiverse-friendly manner
 */
export function formatNeurodiverseTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();

  // Within last minute
  if (diff < 60 * 1000) return 'Just now';

  // Today
  if (now.toDateString() === date.toDateString()) {
    // Simple, low-friction time representation for “today”
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Yesterday
  if (diff < 48 * 60 * 60 * 1000) return 'Yesterday';

  // Within last week
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    return `${Math.floor(diff / (24 * 60 * 60 * 1000))} days ago`;
  }

  // Full date in accessible format
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Calculates time difference with cognitive load consideration
 */
export function timeDiffWithLoad(start: Date, end: Date): string {
  const diff = end.getTime() - start.getTime();
  const minutes = Math.floor(diff / 60000);

  if (minutes < 1) return 'Less than a minute';
  if (minutes < 60) return `${minutes} minute${minutes > 1 ? 's' : ''}`;

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours < 4) {
    if (remainingMinutes === 0) return `${hours} hour${hours > 1 ? 's' : ''}`;
    return `${hours} hour${hours > 1 ? 's' : ''} ${remainingMinutes} min`;
  }

  // For longer durations, simplify output
  return `${Math.round(minutes / 60)} hours`;
}

/**
 * EMOTIONAL TEXT UTILS ============================================
 * Text manipulation preserving emotional tone
 */

/**
 * Truncates text while preserving emotional tone
 */
export function emotionalTruncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;

  // Preserve emotional punctuation
  const lastPunctuation = Math.max(
    text.lastIndexOf('!', maxLength),
    text.lastIndexOf('.', maxLength),
    text.lastIndexOf('?', maxLength),
    text.lastIndexOf(',', maxLength),
  );

  const truncationPoint = lastPunctuation > 0
    ? lastPunctuation + 1
    : maxLength;

  return text.substring(0, truncationPoint) + '…';
}

/**
 * Calculates cognitive load score for text
 */
export function cognitiveLoadScore(text: string): number {
  if (!text) return 0;

  const words = text.split(/\s+/);
  const sentences = text.split(/[.!?]+\s/).filter(Boolean);
  const avgSentenceLength = words.length / (sentences.length || 1);

  // Calculate complexity factors
  const longWordRatio = words.filter(w => w.length > 6).length / words.length;
  const punctuationDensity = (text.match(/[,.!?;:]/g) || []).length / words.length;
  const emotionalDensity = (text.match(/\b(\w+)\b/g)?.filter(w =>
    EMOTIONAL_LEXICON[w.toLowerCase()],
  ).length || 0) / words.length;

  // Weighted cognitive load calculation
  return Math.min(1,
    (avgSentenceLength * 0.4) +
    (longWordRatio * 0.3) +
    (punctuationDensity * 0.2) +
    (emotionalDensity * 0.1),
  );
}

// Emotional lexicon for tone preservation
const EMOTIONAL_LEXICON: Record<string, boolean> = {
  wonderful: true,
  excellent: true,
  pleased: true,
  good: true,
  fine: true,
  terrible: true,
  horrible: true,
  upset: true,
  bad: true,
  poor: true,
  excited: true,
  thrilled: true,
  anxious: true,
  frantic: true,
  calm: true,
  peaceful: true,
  bored: true,
  tired: true,
  confident: true,
  powerful: true,
  helpless: true,
  vulnerable: true,
};

/**
 * RESONANCE UTILS =================================================
 * Emotional vector operations
 */

/**
 * Normalizes a resonance vector
 */
export function normalizeResonance(vector: ResonanceVector): ResonanceVector {
  const magnitude = Math.sqrt(
    vector[0] ** 2 +
    vector[1] ** 2 +
    vector[2] ** 2,
  );

  if (magnitude === 0) return [0, 0, 0];

  return [
    vector[0] / magnitude,
    vector[1] / magnitude,
    vector[2] / magnitude,
  ];
}

/**
 * Calculates resonance distance between two vectors
 */
export function resonanceDistance(
  a: ResonanceVector,
  b: ResonanceVector,
): number {
  return Math.sqrt(
    (a[0] - b[0]) ** 2 +
    (a[1] - b[1]) ** 2 +
    (a[2] - b[2]) ** 2,
  );
}

/**
 * Merges two resonance vectors with weighted average
 */
export function mergeResonance(
  primary: ResonanceVector,
  secondary: ResonanceVector,
  weight: number = 0.7,
): ResonanceVector {
  return [
    primary[0] * weight + secondary[0] * (1 - weight),
    primary[1] * weight + secondary[1] * (1 - weight),
    primary[2] * weight + secondary[2] * (1 - weight),
  ];
}

/**
 * ID GENERATION ===================================================
 * Secure and soulprint-aware identifiers
 */

/**
 * Generates a deterministic UUID based on soulprint
 */
export function soulprintUUID(soulprintId: string, name: string): string {
  const NAMESPACE = '1b671a64-40d5-491e-99b0-da01ff1f3341';
  return uuidv5(name, uuidv5(soulprintId, NAMESPACE));
}

/**
 * Generates a random UUID with soulprint prefix
 */
export function generateSoulprintId(prefix: string = 'sp'): string {
  return `${prefix}-${uuidv4()}`;
}

/**
 * FINANCIAL UTILS =================================================
 * Safe numeric operations for financial calculations
 */

/**
 * Precise currency rounding
 */
export function financialRound(value: number, decimals: number = 2): number {
  return Number(
    Math.round(parseFloat(`${value}e${decimals}`)) + 'e-' + decimals,
  );
}

/**
 * Safely adds currency values
 */
export function safeCurrencyAdd(values: number[]): number {
  return financialRound(
    values.reduce((sum, val) => {
      const num = typeof val === 'number' ? val : 0;
      return sum + (isNaN(num) ? 0 : num);
    }, 0),
  );
}

/**
 * Formats currency with neurodiverse considerations
 */
export function formatCurrency(
  amount: number,
  currency: string = 'USD',
): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  // Apply dyslexia-friendly formatting
  return formatter.format(amount)
    .replace(/,/g, ' ') // Thin space for better readability
    .replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,');
}

/**
 * VOICE UTILS =====================================================
 * Voice command processing
 */

/**
 * Normalizes voice command text
 */
export function normalizeVoiceCommand(command: string): VoiceCommand {
  // Convert to lowercase and remove extra whitespace
  const normalized = command
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

  // Remove filler words
  const cleaned = normalized
    .replace(/\b(um|uh|ah|like|please|can you|would you)\b/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Identify command type
  let type: 'query' | 'command' | 'help' | 'unknown' = 'unknown';
  if (cleaned.startsWith('search') || cleaned.startsWith('find')) type = 'query';
  else if (cleaned.startsWith('book') || cleaned.startsWith('reserve')) type = 'command';
  else if (cleaned.includes('help') || cleaned.includes('assist')) type = 'help';

  // Extract entities
  const entities: Record<string, string> = {};
  const locationMatch = cleaned.match(/\b(to|in|for)\s+(\w+)\b/);
  if (locationMatch) entities.location = locationMatch[2];

  const dateMatch = cleaned.match(/\b(on|for)\s+(\w+\s+\d{1,2})\b/);
  if (dateMatch) entities.date = dateMatch[2];

  return {
    raw: command,
    normalized: cleaned,
    type,
    entities,
    timestamp: new Date(),
  };
}

/**
 * ACCESSIBILITY UTILS =============================================
 * Dyslexia and cognitive accessibility helpers
 */

/**
 * Applies dyslexia-friendly styles to text
 */
export function applyDyslexiaStyles(element: HTMLElement): void {
  element.style.fontFamily = DYSLEXIA_FRIENDLY_FONT;
  element.style.lineHeight = '1.6';
  element.style.letterSpacing = '0.05em';
  element.style.wordSpacing = '0.1em';
}

/**
 * Calculates contrast ratio between two colors
 */
export function contrastRatio(color1: string, color2: string): number {
  const luminance1 = calculateLuminance(color1);
  const luminance2 = calculateLuminance(color2);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * WCAG 2.0 luminance calculation
 */
function calculateLuminance(color: string): number {
  const hex = color.replace('#', '');
  const r = parseInt(hex.substr(0, 2), 16) / 255;
  const g = parseInt(hex.substr(2, 2), 16) / 255;
  const b = parseInt(hex.substr(4, 2), 16) / 255;

  const rsrgb = r <= 0.03928 ? r / 12.92 : Math.pow((r + 0.055) / 1.055, 2.4);
  const gsrgb = g <= 0.03928 ? g / 12.92 : Math.pow((g + 0.055) / 1.055, 2.4);
  const bsrgb = b <= 0.03928 ? b / 12.92 : Math.pow((b + 0.055) / 1.055, 2.4);

  return 0.2126 * rsrgb + 0.7152 * gsrgb + 0.0722 * bsrgb;
}

/**
 * Checks if color combination is accessible
 */
export function isAccessibleColor(
  foreground: string,
  background: string,
): boolean {
  return contrastRatio(foreground, background) >= COLOR_CONTRAST_RATIO;
}

/**
 * SAFETY UTILS ====================================================
 * Protective functions for user safety
 */

/**
 * Sanitizes user input to prevent XSS
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
}

/**
 * Redacts sensitive information from text
 */
export function redactSensitiveInfo(text: string): string {
  return text
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, '****-****-****-****') // Credit cards
    .replace(/\b\d{3}[\s-]?\d{3}[\s-]?\d{5}\b/g, '***-**-*****') // SSN-like patterns
    .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, '***@***.***') // Emails
    .replace(/\b(?:\+?(\d{1,3}))?[-. (]*(\d{3})[-. )]*(\d{3})[-. ]*(\d{4})\b/g, '***-***-****'); // Phone numbers
}

/**
 * EMOTIONAL SAFETY UTILS ==========================================
 * Protection against emotional distress
 */

/**
 * Detects emotional distress in text
 */
export function detectDistress(text: string): boolean {
  if (!text) return false;

  const distressIndicators = [
    'help', 'emergency', 'hurt', 'scared', 'afraid', 'suicide',
    'die', 'anxiety', 'panic', 'trapped', 'unsafe', 'danger',
  ];

  const lowerText = text.toLowerCase();
  return distressIndicators.some(indicator =>
    lowerText.includes(indicator),
  );
}

/**
 * Applies tone softeners to distressing content
 */
export function softenDistressingContent(text: string): string {
  const replacements: Record<string, string> = {
    'die': 'pass away',
    'suicide': 'self-harm',
    'kill': 'harm',
    'hurt': 'uncomfortable',
    'scared': 'concerned',
    'afraid': 'worried',
    'emergency': 'urgent situation',
    'danger': 'concern',
    'trapped': 'unable to leave',
    'anxiety': 'worry',
    'panic': 'strong worry',
  };

  return text.replace(
    new RegExp(`\\b(${Object.keys(replacements).join('|')})\\b`, 'gi'),
    match => replacements[match.toLowerCase()] || match,
  );
}

// Test Utilities ==================================================
export const TestUtils = {
  mockResonanceVector: (): ResonanceVector => [
    Math.random() * 2 - 1,
    Math.random() * 2 - 1,
    Math.random() * 2 - 1,
  ],

  mockToneProfile: (): ToneProfile => ({
    valence: Math.random() * 2 - 1,
    arousal: Math.random() * 2 - 1,
    dominance: Math.random() * 2 - 1,
    cognitiveLoad: Math.random(),
    emotionalEntropy: Math.random(),
    sentenceComplexity: Math.random(),
    neurodiverseFriendly: Math.random() > 0.5,
  }),

  mockEmotionalState: (): EmotionalState => ({
    valence: Math.random() * 2 - 1,
    arousal: Math.random() * 2 - 1,
    dominance: Math.random() * 2 - 1,
    cognitiveLoad: Math.random(),
    emotionalEntropy: Math.random(),
  }),

  generateLongText: (wordCount: number): string => {
    const words = [
      'lorem',
      'ipsum',
      'dolor',
      'sit',
      'amet',
      'consectetur',
      'adipiscing',
      'elit',
      'sed',
      'do',
      'eiusmod',
      'tempor',
      'incididunt',
    ];
    let text = '';
    for (let i = 0; i < wordCount; i++) {
      text += words[Math.floor(Math.random() * words.length)] + ' ';
    }
    return text.trim();
  },
};
