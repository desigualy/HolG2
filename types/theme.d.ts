// types/theme.d.ts
//
// Theme configuration and palette types.
// Declaration file only (no runtime).
//
// Used by:
// - ThemeContext / themeService
// - layout components
// - admin/theme tooling

import type { ThemeMode } from '../styles/themeUtils';

export type ThemeName =
  | 'holidaygo-light'
  | 'holidaygo-dark'
  | 'high-contrast'
  | (string & {});

/**
 * High-level semantic palette used by components.
 */
export interface ThemePalette {
  background: string;
  foreground: string;
  surface: string;
  surfaceMuted: string;
  border: string;
  accent: string;
  accentSoft: string;
  danger: string;
  warning: string;
  success: string;
  muted: string;
}

/**
 * Configuration for dyslexia-friendly text styling.
 * This is referenced by context/runtime types.
 */
export interface DyslexiaStylesConfig {
  /**
   * Whether a dyslexia-friendly font is active.
   */
  enabled: boolean;
  /**
   * Relative font-size multiplier (e.g. 1.1, 1.2).
   */
  fontScale: number;
  /**
   * Additional letter spacing in `em` units.
   */
  letterSpacingEm: number;
  /**
   * Line height multiplier.
   */
  lineHeight: number;
}

/**
 * Per-theme configuration, mapping modes to palettes and extras.
 */
export interface ThemeDefinition {
  name: ThemeName;
  /**
   * Optional human-friendly label to show in UI.
   */
  label?: string;
  /**
   * Base mode used for this theme (light/dark/system).
   */
  mode: ThemeMode;
  /**
   * Semantic palette for this theme.
   */
  palette: ThemePalette;
  /**
   * Optional dyslexia style defaults.
   */
  dyslexia?: DyslexiaStylesConfig;
}

/**
 * A registry of themes keyed by name.
 */
export interface ThemeRegistry {
  [key: string]: ThemeDefinition;
}
