// services/accessibility/accessibilityService.ts
//
// Production-grade accessibility preference service.
//
// This module is deliberately safe for CLIENT usage.
// It does **not** import any server-only modules.
//
// Behaviour:
// - Best-effort POST to internal API routes so you can wire
//   Supabase or any store behind `/api/accessibility/*`.
// - Never throws to the caller – failures are logged to console.
// - Hooks (useDyslexiaFont / useVoiceNav) already handle
//   localStorage; this layer is purely for centralised persistence
//   and future analytics wiring.

export type AccessibilityPreferenceValue =
  | boolean
  | string
  | number
  | null;

interface AccessibilityPreferencePayload {
  key: string;
  value: AccessibilityPreferenceValue;
  updatedAt: string;
  category: 'accessibility' | 'navigation';
}

/**
 * Internal helper – only runs in the browser, never throws.
 */
async function postPreference(
  endpoint: string,
  payload: AccessibilityPreferencePayload,
): Promise<void> {
  if (typeof window === 'undefined' || typeof fetch === 'undefined') {
    // Server or non-browser runtime – nothing to do.
    return;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);

    await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      // Allow fire-and-forget on page unload
      keepalive: true,
    });

    clearTimeout(timeout);
  } catch (error) {
    // Do **not** surface to UI – this is auxiliary persistence
    // and should never break accessibility features.
    console.warn(
      '[accessibilityService] Failed to persist preference:',
      endpoint,
      error,
    );
  }
}

/**
 * Store a visual / cognitive accessibility preference, such as
 * dyslexia font, font scaling, high-contrast mode, etc.
 *
 * Used by:
 * - components/hooks/accessability/useDyslexiaFont
 */
export async function storeAccessibilityPreference(
  key: string,
  value: AccessibilityPreferenceValue,
): Promise<void> {
  const payload: AccessibilityPreferencePayload = {
    key,
    value,
    category: 'accessibility',
    updatedAt: new Date().toISOString(),
  };

  await postPreference('/api/accessibility/preferences', payload);
}

/**
 * Store navigation-related preferences, such as voice navigation
 * enabled / disabled, gesture nav, or simplified menus.
 *
 * Used by:
 * - components/hooks/accessability/useVoiceNav
 */
export async function storeNavigationPreference(
  key: string,
  value: AccessibilityPreferenceValue,
): Promise<void> {
  const payload: AccessibilityPreferencePayload = {
    key,
    value,
    category: 'navigation',
    updatedAt: new Date().toISOString(),
  };

  await postPreference('/api/accessibility/navigation', payload);
}

export default {
  storeAccessibilityPreference,
  storeNavigationPreference,
};
