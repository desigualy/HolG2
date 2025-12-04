// lib/auth/auth.ts

/**
 * Centralised lightweight auth helpers.
 *
 * This file is intentionally environment-safe:
 * - On the client, it uses localStorage.
 * - On the server / during prerender, it safely falls back to "not authenticated"
 *   without throwing, so it won't break static export.
 */

export type AuthStatus = 'authenticated' | 'unauthenticated';

export interface AuthSession {
  userId: string;
  token?: string;
  expiresAt?: string; // ISO timestamp
}

const AUTH_STORAGE_KEY = 'holidaygo2-auth-session-v1';

const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

/**
 * Returns the stored auth session from localStorage (client only).
 * On the server or if anything is invalid, returns null.
 */
export async function getStoredSession(): Promise<AuthSession | null> {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<AuthSession>;
    if (!parsed || typeof parsed.userId !== 'string') {
      return null;
    }

    const session: AuthSession = {
      userId: parsed.userId,
      token: parsed.token,
      expiresAt: parsed.expiresAt,
    };

    // Optional expiry handling
    if (session.expiresAt) {
      const expiry = Date.parse(session.expiresAt);
      if (!Number.isNaN(expiry) && expiry < Date.now()) {
        return null;
      }
    }

    return session;
  } catch (error) {
    console.error('[auth] Failed to read stored session', error);
    return null;
  }
}

/**
 * Core authentication check used by pages like /Login, /InstallApp, etc.
 *
 * It is deliberately conservative:
 * - On the client, checks localStorage for a valid session.
 * - If a userId is provided, it must match the stored session.
 * - On the server/prerender, always returns false (safe default) so the app
 *   does not crash during static export.
 */
export async function isAuthenticated(userId?: string | null): Promise<boolean> {
  // Server / prerender: no browser storage, treat as logged out
  if (!isBrowser()) {
    return false;
  }

  const session = await getStoredSession();
  if (!session) return false;

  if (userId && session.userId !== userId) {
    return false;
  }

  return true;
}

/**
 * Lightweight guard that callers can use when they only care about status.
 * This is intentionally simple to avoid throwing during prerender.
 */
export async function ensureAuth(userId?: string | null): Promise<AuthStatus> {
  const ok = await isAuthenticated(userId);
  return ok ? 'authenticated' : 'unauthenticated';
}
