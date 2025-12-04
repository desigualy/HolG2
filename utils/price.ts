// utils/price.ts

/**
 * Emotionally Intelligent Pricing Utilities
 * Hardened with neurodiversity safeguards and cognitive load management
 */

// Local structural types – decoupled from '@/types/*'

export type EmotionalState =
  | 'SERENE'
  | 'CURIOUS'
  | 'FATIGUED'
  | 'ANXIOUS'
  | 'OVERWHELMED'
  | 'TRUSTING'
  | (string & {}); // allow additional states without breaking

export type EmotionalVector = [number, number, number];

// Match the cognitive load semantics used in this file
export enum CognitiveLoadLevel {
  Calm = 0,
  Focused = 1,
  Strained = 2,
  Overload = 3,
}

// Structural cache interface compatible with utils/cache resonanceCache
export interface ResonanceCache {
  set: (key: string, value: unknown, ttl: number, emotionalVector: EmotionalVector) => void;
}

// Emotional price presentation options
export interface PricePresentationOptions {
  cognitiveLoad: CognitiveLoadLevel;
  emotionalState: EmotionalState;
  emotionalVector: EmotionalVector;
  neuroProfile?: 'dyslexia' | 'adhd' | 'autism' | 'default';
  currency: string;
  resonanceCache?: ResonanceCache;
}

// Price sensitivity levels
export enum PriceSensitivity {
  LOW = 0.3,
  MEDIUM = 0.6,
  HIGH = 0.9,
}

// Price trend directions
export type TrendDirection =
  | 'sharp-up'
  | 'moderate-up'
  | 'stable'
  | 'moderate-down'
  | 'sharp-down';

// Emotional price rounding rules
const EMOTIONAL_ROUNDING: Record<EmotionalState, 'nearest' | 'up' | 'down'> = {
  SERENE: 'nearest',
  CURIOUS: 'nearest',
  FATIGUED: 'down',
  ANXIOUS: 'down',
  OVERWHELMED: 'down',
  TRUSTING: 'nearest',
};

// Neurodiverse formatting profiles
const NEURO_FORMATTING_PROFILES = {
  dyslexia: {
    decimalPlaces: 0,
    currencySymbol: true,
    simplifyThreshold: 1000,
    chunking: true,
  },
  adhd: {
    decimalPlaces: 0,
    currencySymbol: true,
    simplifyThreshold: 500,
    chunking: false,
  },
  autism: {
    decimalPlaces: 2,
    currencySymbol: false,
    simplifyThreshold: Infinity,
    chunking: true,
  },
  default: {
    decimalPlaces: 2,
    currencySymbol: true,
    simplifyThreshold: 10000,
    chunking: true,
  },
};

// Gentle price descriptors
const GENTLE_DESCRIPTORS: Record<EmotionalState, Record<number, string>> = {
  SERENE: {
    1: 'very affordable',
    2: 'modest',
    3: 'reasonable',
    4: 'premium',
    5: 'exclusive',
  },
  ANXIOUS: {
    1: 'very affordable',
    2: 'budget-friendly',
    3: 'moderate',
    4: 'investment',
    5: 'significant',
  },
  OVERWHELMED: {
    1: 'small',
    2: 'manageable',
    3: 'modest',
    4: 'substantial',
    5: 'considerable',
  },
  FATIGUED: {
    1: 'low',
    2: 'moderate',
    3: 'fair',
    4: 'elevated',
    5: 'high',
  },
  CURIOUS: {
    1: 'minimal',
    2: 'modest',
    3: 'standard',
    4: 'enhanced',
    5: 'premium',
  },
  TRUSTING: {
    1: 'accessible',
    2: 'moderate',
    3: 'balanced',
    4: 'quality',
    5: 'exceptional',
  },
};

/**
 * Format price with neurodiverse considerations
 */
export function formatNeuroPrice(
  amount: number,
  options: PricePresentationOptions
): { display: string; descriptor: string; emotionalWeight: number } {
  // Select neurodiverse formatting profile
  const profile = options.neuroProfile
    ? NEURO_FORMATTING_PROFILES[options.neuroProfile]
    : NEURO_FORMATTING_PROFILES.default;

  // Apply emotional rounding
  const roundedAmount = applyEmotionalRounding(amount, options.emotionalState);

  // Simplify based on cognitive load
  const simplifiedAmount = applyCognitiveSimplification(
    roundedAmount,
    options.cognitiveLoad,
    profile.simplifyThreshold
  );

  // Format the number
  const formatted = formatNumber(
    simplifiedAmount,
    options.currency,
    profile.decimalPlaces,
    profile.currencySymbol,
    profile.chunking
  );

  // Generate emotional descriptor
  const descriptor = generatePriceDescriptor(simplifiedAmount, options.emotionalState);

  // Calculate emotional weight
  const emotionalWeight = calculatePriceEmotionalWeight(simplifiedAmount, options.emotionalVector);

  // Cache formatted price
  if (options.resonanceCache) {
    options.resonanceCache.set(
      `price:${amount}:${options.currency}`,
      { formatted, descriptor },
      0.7, // CALM resonance
      options.emotionalVector
    );
  }

  return {
    display: formatted,
    descriptor,
    emotionalWeight,
  };
}

/**
 * Apply emotionally-aware rounding
 */
function applyEmotionalRounding(amount: number, emotionalState: EmotionalState): number {
  const roundingMethod = EMOTIONAL_ROUNDING[emotionalState];

  switch (roundingMethod) {
    case 'up':
      return Math.ceil(amount);
    case 'down':
      return Math.floor(amount);
    case 'nearest':
    default:
      return Math.round(amount);
  }
}

/**
 * Simplify price based on cognitive load
 */
function applyCognitiveSimplification(
  amount: number,
  cognitiveLoad: CognitiveLoadLevel,
  threshold: number
): number {
  switch (cognitiveLoad) {
    case CognitiveLoadLevel.Overload:
      // Simplify to nearest 100 for large amounts
      if (amount > 1000) return Math.round(amount / 100) * 100;
      // Simplify to nearest 10 for medium amounts
      if (amount > 100) return Math.round(amount / 10) * 10;
      return amount;

    case CognitiveLoadLevel.Strained:
      // Simplify to nearest 10 for amounts over threshold
      if (amount > threshold) return Math.round(amount / 10) * 10;
      return amount;

    default:
      return amount;
  }
}

/**
 * Format number with neurodiverse options
 */
function formatNumber(
  amount: number,
  currency: string,
  decimals: number,
  showSymbol: boolean,
  chunking: boolean
): string {
  // Create formatter options
  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
    useGrouping: chunking,
  };

  // Format the amount
  let formatted = new Intl.NumberFormat('en-GB', options).format(amount);

  // Remove symbol if needed
  if (!showSymbol) {
    const symbol = new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency,
    })
      .format(0)
      .replace(/[0.,\s]/g, '');

    if (symbol) {
      formatted = formatted.replace(symbol, '').trim();
    }
  }

  return formatted;
}

/**
 * Generate emotional price descriptor
 */
function generatePriceDescriptor(amount: number, emotionalState: EmotionalState): string {
  // Determine price tier
  let tier = 1;
  if (amount > 1000) tier = 5;
  else if (amount > 500) tier = 4;
  else if (amount > 100) tier = 3;
  else if (amount > 50) tier = 2;

  return (GENTLE_DESCRIPTORS[emotionalState] &&
    GENTLE_DESCRIPTORS[emotionalState][tier]) || 'fair';
}

/**
 * Calculate emotional weight of price
 */
function calculatePriceEmotionalWeight(
  amount: number,
  emotionalVector: EmotionalVector
): number {
  // Base weight increases with price
  let weight = Math.min(1, amount / 10000);

  // Adjust by emotional state
  const [valence, arousal, dominance] = emotionalVector;

  // Negative valence increases weight
  if (valence < 0) {
    weight *= 1 + Math.abs(valence);
  }

  // High arousal increases weight
  if (arousal > 0.5) {
    weight *= 1 + (arousal - 0.5) * 1.5;
  }

  // Low dominance increases weight
  if (dominance < 0.3) {
    weight *= 1.5;
  }

  return Math.min(1, weight);
}

/**
 * Calculate price sensitivity based on user profile
 */
export function calculatePriceSensitivity(
  basePrice: number,
  comparisonPrice: number,
  emotionalVector: EmotionalVector
): PriceSensitivity {
  const priceDifference = Math.abs(basePrice - comparisonPrice);
  const percentageDifference = priceDifference / basePrice;

  // Calculate sensitivity score (0-1)
  let sensitivity = Math.min(1, percentageDifference * 5);

  // Adjust by emotional vector
  const [valence, arousal] = emotionalVector;

  // Negative valence increases sensitivity
  if (valence < 0) {
    sensitivity *= 1 + Math.abs(valence);
  }

  // High arousal increases sensitivity
  if (arousal > 0.5) {
    sensitivity *= 1 + (arousal - 0.5);
  }

  // Classify sensitivity
  if (sensitivity < PriceSensitivity.LOW) return PriceSensitivity.LOW;
  if (sensitivity < PriceSensitivity.MEDIUM) return PriceSensitivity.MEDIUM;
  return PriceSensitivity.HIGH;
}

/**
 * Present price comparison gently
 */
export function presentPriceComparison(
  original: number,
  current: number,
  options: PricePresentationOptions
): { message: string; direction: 'saving' | 'increase' | 'same'; emotionalImpact: number } {
  const difference = original - current;
  const percentage = Math.abs(difference) / original;

  // Determine comparison direction
  let direction: 'saving' | 'increase' | 'same' = 'same';
  if (difference > 0) direction = 'saving';
  if (difference < 0) direction = 'increase';

  // Format the amounts
  const formattedOriginal = formatNeuroPrice(original, options).display;
  const formattedCurrent = formatNeuroPrice(current, options).display;

  // Create gentle messages based on emotional state
  let message = '';
  const emotionalImpact = Math.min(1, percentage * 5);

  switch (options.emotionalState) {
    case 'ANXIOUS':
      if (direction === 'saving') {
        message = `Now ${formattedCurrent}, reduced from ${formattedOriginal}`;
      } else if (direction === 'increase') {
        message = `Currently ${formattedCurrent}`;
      } else {
        message = `Stable at ${formattedCurrent}`;
      }
      break;

    case 'OVERWHELMED':
      if (direction === 'saving') {
        message = `Reduced to ${formattedCurrent}`;
      } else if (direction === 'increase') {
        message = `Now ${formattedCurrent}`;
      } else {
        message = `${formattedCurrent}`;
      }
      break;

    case 'FATIGUED':
      if (direction === 'saving') {
        message = `Lower price: ${formattedCurrent}`;
      } else if (direction === 'increase') {
        message = `Current price: ${formattedCurrent}`;
      } else {
        message = `Unchanged: ${formattedCurrent}`;
      }
      break;

    default:
      if (direction === 'saving') {
        message = `Now ${formattedCurrent}, was ${formattedOriginal}`;
      } else if (direction === 'increase') {
        message = `Now ${formattedCurrent}, previously ${formattedOriginal}`;
      } else {
        message = `Remains at ${formattedCurrent}`;
      }
  }

  // Simplify for high cognitive load
  if (options.cognitiveLoad >= CognitiveLoadLevel.Strained) {
    message = formattedCurrent;
  }

  return {
    message,
    direction,
    emotionalImpact,
  };
}

/**
 * Detect price trend with emotional smoothing
 */
export function detectPriceTrend(
  prices: number[],
  emotionalVector: EmotionalVector
): { direction: TrendDirection; volatility: number; explanation: string } {
  if (prices.length < 2) {
    return {
      direction: 'stable',
      volatility: 0,
      explanation: 'Insufficient data',
    };
  }

  // Calculate simple moving average
  const sum = prices.reduce((a, b) => a + b, 0);
  const average = sum / prices.length;

  // Calculate volatility (standard deviation)
  const variance =
    prices.reduce((acc, price) => acc + Math.pow(price - average, 2), 0) / prices.length;
  const volatility = Math.sqrt(variance);

  // Calculate trend direction
  const first = prices[0];
  const last = prices[prices.length - 1];
  const change = last - first;
  const percentageChange = Math.abs(change) / first;

  // Apply emotional smoothing (reduce perceived volatility)
  const [valence] = emotionalVector;
  const smoothedVolatility = volatility * (1 - Math.max(0, valence));

  // Determine direction based on smoothed values
  let direction: TrendDirection = 'stable';

  if (change > 0) {
    direction = percentageChange > 0.15 ? 'sharp-up' : 'moderate-up';
  } else if (change < 0) {
    direction = percentageChange > 0.15 ? 'sharp-down' : 'moderate-down';
  }

  // Further smooth direction for anxious states
  if (valence < -0.3) {
    if (direction === 'sharp-up') direction = 'moderate-up';
    if (direction === 'sharp-down') direction = 'moderate-down';
  }

  // Generate gentle explanation
  const explanations: Record<TrendDirection, string> = {
    'sharp-up': 'Prices have risen significantly',
    'moderate-up': 'Prices have increased moderately',
    stable: 'Prices have remained stable',
    'moderate-down': 'Prices have decreased moderately',
    'sharp-down': 'Prices have fallen significantly',
  };

  return {
    direction,
    volatility: smoothedVolatility,
    explanation: explanations[direction],
  };
}

/**
 * Calculate installment payments gently
 */
export function calculateInstallments(
  total: number,
  installments: number,
  options: PricePresentationOptions
): { payment: string; totalCost: string; interestNote: string } {
  // Calculate installment amount
  const installmentAmount = total / installments;

  // Format installment payment
  const payment = formatNeuroPrice(installmentAmount, options).display;

  // Format total cost
  const totalCost = formatNeuroPrice(total, options).display;

  // Generate interest note
  let interestNote = '';
  if (options.emotionalState === 'ANXIOUS') {
    interestNote = 'Total remains the same';
  } else if (options.emotionalState === 'OVERWHELMED') {
    interestNote = `Total: ${totalCost}`;
  } else {
    interestNote = `Total payment remains ${totalCost}`;
  }

  // Simplify for high cognitive load
  if (options.cognitiveLoad >= CognitiveLoadLevel.Strained) {
    return { payment, totalCost, interestNote: '' };
  }

  return { payment, totalCost, interestNote };
}

/**
 * Convert currency with emotional safety
 */
export function convertCurrency(
  amount: number,
  fromCurrency: string,
  toCurrency: string,
  exchangeRate: number,
  options: PricePresentationOptions
): { converted: string; note: string } {
  // Perform conversion
  const convertedAmount = amount * exchangeRate;

  // Format converted amount
  const converted = formatNeuroPrice(convertedAmount, {
    ...options,
    currency: toCurrency,
  }).display;

  // Create conversion note
  let note = '';
  if (options.emotionalState === 'ANXIOUS') {
    note = `Approximately ${converted}`;
  } else if (options.cognitiveLoad >= CognitiveLoadLevel.Strained) {
    note = converted;
  } else {
    note = `≈ ${converted} based on current rates`;
  }

  return { converted, note };
}

/**
 * Calculate discount percentage gently
 */
export function presentDiscount(
  original: number,
  discounted: number,
  options: PricePresentationOptions
): { percentage: number; message: string } {
  const discount = 1 - discounted / original;
  const percentage = Math.round(discount * 100);

  // Create gentle message
  let message = '';
  if (percentage > 50) {
    message = 'Exceptional value';
  } else if (percentage > 30) {
    message = 'Significant saving';
  } else if (percentage > 15) {
    message = 'Good discount';
  } else if (percentage > 5) {
    message = 'Small saving';
  } else {
    message = 'Slight reduction';
  }

  // Adjust for anxious users
  if (options.emotionalState === 'ANXIOUS' && percentage < 10) {
    message = 'Reduced price';
  }

  // Simplify for high cognitive load
  if (options.cognitiveLoad >= CognitiveLoadLevel.Strained) {
    return { percentage, message: `${percentage}% off` };
  }

  return { percentage, message };
}

/**
 * Normalize price for comparison
 */
export function normalizePrice(price: number): number {
  // Handle floating point precision issues
  return parseFloat(price.toFixed(4));
}

// Price utility cache keys
export function getPriceCacheKey(amount: number, currency: string): string {
  return `price:${normalizePrice(amount)}:${currency}`;
}
