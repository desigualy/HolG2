// services/theme/themeService.ts

/**
 * Theme preference service
 *
 * Centralises persistence of theme / cognitive profile state.
 *
 * Design goals:
 * - Works only in the browser (localStorage)
 * - Safe in SSR/Edge contexts (no window access on import)
 * - Returns `null` if nothing is stored, without throwing
 *
 * ThemeContext is intentionally typed locally; we treat this module as a
 * structural persistence layer to avoid circular type imports.
 */

const THEME_STORAGE_KEY = 'holidaygo-theme-v1';

type SerializableThemeState = unknown;

const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

/**
 * Persist the current theme / cognitive profile to localStorage.
 *
 * Called automatically from ThemeContext when state.version > 1.
 */
export async function storeThemePreference(
  state: SerializableThemeState
): Promise<void> {
  if (!isBrowser()) {
    // Nothing to do on the server – we silently ignore.
    return;
  }

  try {
    const payload = JSON.stringify({
      state,
      storedAt: new Date().toISOString(),
      version: 1,
    });

    window.localStorage.setItem(THEME_STORAGE_KEY, payload);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[themeService] Failed to store theme preference', error);
  }
}

/**
 * Load a previously stored theme / cognitive profile.
 *
 * Returns:
 * - The stored `state` object if present and valid
 * - `null` otherwise
 */
export async function loadThemePreference(): Promise<SerializableThemeState | null> {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as {
      state?: SerializableThemeState;
      storedAt?: string;
      version?: number;
    };

    if (!parsed || typeof parsed !== 'object') {
      return null;
    }

    // Give ourselves room to evolve the schema later
    if (parsed.version && parsed.version > 1) {
      // Future migrations can hook in here.
    }

    return parsed.state ?? null;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.warn('[themeService] Failed to load theme preference', error);
    return null;
  }
}

/**
 * Default export as a convenience bundle, in case any callers prefer
 * `import themeService from '@/services/theme/themeService'`.
 */
const themeService = {
  storeThemePreference,
  loadThemePreference,
};

export default themeService;
