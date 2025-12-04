export interface FontAdjustmentPrefs {
  baseSize?: number; // px
  dyslexiaFriendly?: boolean;
  highContrast?: boolean;
}

/**
 * Compute font style tokens for a11y-friendly rendering.
 * This is pure and can be used on both client & server.
 */
export function getFontAdjustments(prefs: FontAdjustmentPrefs = {}) {
  const baseSize = prefs.baseSize ?? 14;

  const size = Math.min(Math.max(baseSize, 12), 20);
  const lineHeight = prefs.dyslexiaFriendly ? 1.7 : 1.5;

  return {
    fontSize: `${size}px`,
    lineHeight,
    letterSpacing: prefs.dyslexiaFriendly ? '0.03em' : '0em',
    fontFamily: prefs.dyslexiaFriendly
      ? `'Atkinson Hyperlegible', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`
      : `system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif`,
    highContrast: !!prefs.highContrast,
  };
}
