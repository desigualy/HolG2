// styles/themeUtils.ts

/**
 * Theme utilities
 *
 * These helpers centralise theme-related decisions so components and
 * contexts can:
 * - Resolve an initial theme mode
 * - Check whether dark mode is active
 * - Apply the resolved theme to the document element
 * - Access simple colour tokens structurally
 *
 * Everything is written to be safe in SSR/Edge contexts – no direct
 * window/document access on import.
 */

export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeTokens {
  background: string;
  foreground: string;
  muted: string;
  accent: string;
  accentSoft: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
}

const LIGHT_THEME_TOKENS: ThemeTokens = {
  background: '#ffffff',
  foreground: '#111827',
  muted: '#6b7280',
  accent: '#0ea5e9',
  accentSoft: '#e0f2fe',
  border: '#e5e7eb',
  danger: '#ef4444',
  success: '#22c55e',
  warning: '#f97316',
};

const DARK_THEME_TOKENS: ThemeTokens = {
  background: '#020617',
  foreground: '#e5e7eb',
  muted: '#9ca3af',
  accent: '#38bdf8',
  accentSoft: '#082f49',
  border: '#1f2937',
  danger: '#f87171',
  success: '#4ade80',
  warning: '#fb923c',
};

const isBrowser = (): boolean =>
  typeof window !== 'undefined' &&
  typeof document !== 'undefined' &&
  typeof document.documentElement !== 'undefined';

/**
 * Resolve whether the OS/browser prefers dark mode.
 */
export function prefersDarkMode(): boolean | null {
  if (!isBrowser()) return null;

  try {
    return window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return null;
  }
}

/**
 * Resolve an initial theme mode, favouring an explicit user choice
 * when present and falling back to system preference.
 */
export function resolveInitialThemeMode(
  explicitMode?: ThemeMode | null
): ThemeMode {
  if (explicitMode && explicitMode !== 'system') {
    return explicitMode;
  }

  const systemPrefersDark = prefersDarkMode();
  if (systemPrefersDark === null) return 'light';

  return systemPrefersDark ? 'dark' : 'light';
}

/**
 * Check if a given mode results in a dark appearance.
 */
export function isDarkThemeActive(
  mode: ThemeMode,
  systemPrefersDark: boolean | null = prefersDarkMode()
): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;

  // mode === 'system'
  if (systemPrefersDark === null) return false;
  return systemPrefersDark;
}

/**
 * Return colour tokens for the current mode.
 */
export function getThemeTokens(
  mode: ThemeMode,
  systemPrefersDark: boolean | null = prefersDarkMode()
): ThemeTokens {
  const dark = isDarkThemeActive(mode, systemPrefersDark);
  return dark ? DARK_THEME_TOKENS : LIGHT_THEME_TOKENS;
}

/**
 * Apply a theme mode to the <html> element via data attribute + class.
 *
 * This is the low-level hook used by ThemeContext / layout to keep
 * Tailwind's `dark:` variants in sync with user preference.
 */
export function applyThemeToDocument(
  mode: ThemeMode,
  systemPrefersDark: boolean | null = prefersDarkMode()
): void {
  if (!isBrowser()) return;

  const root = document.documentElement;
  const dark = isDarkThemeActive(mode, systemPrefersDark);

  root.dataset.theme = mode;
  if (dark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

/**
 * Simple toggler for UI controls.
 *
 * - light → dark
 * - dark → light
 * - system → light (explicit)
 */
export function toggleThemeMode(current: ThemeMode): ThemeMode {
  if (current === 'light') return 'dark';
  if (current === 'dark') return 'light';
  return 'light';
}
