// utils/emotionalTruncate.ts

/**
 * Emotionally-aware text truncation.
 *
 * This trims a string to a max length, ideally respecting
 * sentence boundaries when possible.
 *
 * If no sensible boundary is found within limits,
 * it will hard-truncate.
 *
 * This is intentionally simple and predictable.
 */

export interface EmotionalTruncateOptions {
  maxLength: number;
  preferSentenceBoundary?: boolean;
}

export function emotionalTruncate(
  text: string,
  options: EmotionalTruncateOptions
): string {
  const { maxLength, preferSentenceBoundary = false } = options;

  if (typeof text !== 'string') return '';
  if (text.length <= maxLength) return text;

  const hard = text.slice(0, maxLength);

  if (!preferSentenceBoundary) {
    return hard.trimEnd() + '…';
  }

  // Try to find a natural break: '.', '!' or '?'
  const boundary = Math.max(
    hard.lastIndexOf('.'),
    hard.lastIndexOf('!'),
    hard.lastIndexOf('?')
  );

  if (boundary > maxLength * 0.5) {
    return text.slice(0, boundary + 1).trimEnd() + '…';
  }

  return `${hard.trimEnd()}…`;
}

export default emotionalTruncate;
