'use client';

import { injectFontFace, removeFontFace } from '@/utils/fontUtils';

// Local type definitions – kept minimal and aligned with usage in this file
type DyslexiaStylesConfig = {
  fontFamily: string;
  fontSize: string;
  fontWeight: string | number;
  lineHeight: string | number;
  letterSpacing: string;
  wordSpacing: string;
  color: string;
  backgroundColor: string;
  textAlign: 'left' | 'right' | 'center' | 'justify';
  maxWidth: string;
  paragraphSpacing: string;
  linkUnderline: 'always' | 'hover' | 'none';
  linkColor: string;
  contrastRatio: number;
};

type EmotionalState = {
  resonance?: number;
  cognitiveLoad?: number;
};

// Default dyslexia-friendly styles
const DEFAULT_STYLES: DyslexiaStylesConfig = {
  fontFamily: 'OpenDyslexic',
  fontSize: '18px',
  fontWeight: '400',
  lineHeight: '1.8',
  letterSpacing: '0.035em',
  wordSpacing: '0.1em',
  color: '#333333',
  backgroundColor: '#f8f8f8',
  textAlign: 'left',
  maxWidth: '80ch',
  paragraphSpacing: '1.5em',
  linkUnderline: 'always',
  linkColor: '#0066cc',
  contrastRatio: 4.5,
};

// Font face configuration for OpenDyslexic
const OPENDYSLEXIC_FONT_FACE = {
  fontFamily: 'OpenDyslexic',
  fontStyle: 'normal',
  fontWeight: '400',
  src: `
    url('/fonts/OpenDyslexic-Regular.otf') format('opentype'),
    url('/fonts/OpenDyslexic-Regular.woff2') format('woff2')
  `,
};

// Style element ID for easy removal
const STYLE_ELEMENT_ID = 'dyslexia-styles-override';

type ApplyArg = boolean | Partial<DyslexiaStylesConfig>;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/**
 * Compute an adaptive multiplier for font size based on emotional state.
 * Larger font for higher cognitive load or lower resonance, within sane bounds.
 */
const getEmotionallyAdaptiveValue = (state: EmotionalState): number => {
  const resonance = clamp(state.resonance ?? 0.8, 0, 1);
  const cognitiveLoad = clamp(state.cognitiveLoad ?? 0.2, 0, 1);

  const baseScale = 1.0;
  const resonanceAdjustment = (1 - resonance) * 0.25; // lower resonance → slightly bigger
  const loadAdjustment = cognitiveLoad * 0.35; // higher load → bigger

  return clamp(baseScale + resonanceAdjustment + loadAdjustment, 1, 1.6);
};

/**
 * Applies dyslexia-friendly styles to the document.
 *
 * Backwards compatible:
 *  - applyDyslexiaStyles(true | false)  // simple enable/disable
 *  - applyDyslexiaStyles({ ...overrides }, emotionalState?, enableFontInjection?)
 */
export const applyDyslexiaStyles = (
  enableOrOptions: ApplyArg,
  emotionalState: EmotionalState = { resonance: 0.8, cognitiveLoad: 0.2 },
  enableFontInjection: boolean = true,
) => {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const enable = typeof enableOrOptions === 'boolean' ? enableOrOptions : true;
  const options: Partial<DyslexiaStylesConfig> =
    typeof enableOrOptions === 'boolean' ? {} : enableOrOptions;

  const existing = document.getElementById(STYLE_ELEMENT_ID) as
    | HTMLStyleElement
    | null;

  if (!enable) {
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    if (enableFontInjection) {
      removeFontFace(OPENDYSLEXIC_FONT_FACE.fontFamily);
    }
    root.classList.remove('dyslexia-font');
    try {
      sessionStorage.setItem('fontAccessibility', 'standard');
    } catch {
      // ignore storage failures (private mode, etc.)
    }
    return;
  }

  const adaptiveMultiplier = getEmotionallyAdaptiveValue(emotionalState);

  const styles: DyslexiaStylesConfig = {
    ...DEFAULT_STYLES,
    ...options,
    fontSize:
      options.fontSize ||
      `calc(${DEFAULT_STYLES.fontSize} * ${adaptiveMultiplier})`,
  };

  if (enableFontInjection) {
    injectFontFace(OPENDYSLEXIC_FONT_FACE);
  }

  let styleElement = existing;
  if (!styleElement) {
    styleElement = document.createElement('style');
    styleElement.id = STYLE_ELEMENT_ID;
    document.head.appendChild(styleElement);
  }

  styleElement.innerHTML = `
    .dyslexia-font, .dyslexia-font * {
      font-family: ${styles.fontFamily} !important;
      font-size: ${styles.fontSize};
      font-weight: ${styles.fontWeight};
      line-height: ${styles.lineHeight};
      letter-spacing: ${styles.letterSpacing};
      word-spacing: ${styles.wordSpacing};
      color: ${styles.color};
      background-color: ${styles.backgroundColor};
      text-align: ${styles.textAlign};
      max-width: ${styles.maxWidth};
    }

    .dyslexia-font a {
      text-decoration: ${
        styles.linkUnderline === 'always' ? 'underline' : 'none'
      };
      color: ${styles.linkColor};
    }
  `;

  root.classList.add('dyslexia-font');
  try {
    sessionStorage.setItem('fontAccessibility', 'dyslexic');
  } catch {
    // ignore storage failures
  }
};
