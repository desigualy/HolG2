// auth/User.ts
//
// Canonical user + session model for HolidayGo2.
//
// This file provides a small, framework-agnostic runtime for working
// with authenticated users and their sessions. It is intentionally
// light on assumptions so it can be used from both API routes and
// client components without pulling in heavy auth libraries.

export type UserRole = 'guest' | 'user' | 'admin' | 'superadmin' | string;

export interface UserIdentity {
  id: string;
  email: string | null;
  name: string | null;
  avatarUrl?: string | null;
  role: UserRole;
  createdAt: string; // ISO datetime
  lastActiveAt?: string; // ISO datetime
}

export interface DeviceMeta {
  id: string;
  label?: string;
  lastSeenAt?: string; // ISO datetime
  trusted?: boolean;
}

export interface UserSession {
  user: UserIdentity | null;
  sessionId: string | null;
  issuedAt: string; // ISO datetime
  expiresAt?: string; // ISO datetime
  device?: DeviceMeta;
}

const AUTH_STORAGE_KEY = 'holidaygo-auth-session-v1';

function nowIso(): string {
  return new Date().toISOString();
}

function isBrowser(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.localStorage !== 'undefined'
  );
}

// ---------------------------------------------------------------------------
// Identity helpers
// ---------------------------------------------------------------------------

export function createIdentity(
  input: Partial<UserIdentity> & { id: string },
): UserIdentity {
  const createdAt =
    typeof input.createdAt === 'string' && input.createdAt.length > 0
      ? input.createdAt
      : nowIso();

  return {
    id: input.id,
    email: input.email ?? null,
    name: input.name ?? null,
    avatarUrl: input.avatarUrl ?? null,
    role: input.role ?? 'user',
    createdAt,
    lastActiveAt: input.lastActiveAt ?? createdAt,
  };
}

export function touchIdentity(identity: UserIdentity): UserIdentity {
  return {
    ...identity,
    lastActiveAt: nowIso(),
  };
}

export function isAdmin(identity: UserIdentity | null | undefined): boolean {
  if (!identity) return false;
  const role = String(identity.role || '').toLowerCase();
  return role === 'admin' || role === 'superadmin';
}

export function isSuperAdmin(
  identity: UserIdentity | null | undefined,
): boolean {
  if (!identity) return false;
  const role = String(identity.role || '').toLowerCase();
  return role === 'superadmin';
}

// ---------------------------------------------------------------------------
// Session helpers
// ---------------------------------------------------------------------------

export function createSession(
  identity: UserIdentity | null,
  opts?: {
    sessionId?: string | null;
    device?: DeviceMeta;
    ttlMinutes?: number;
  },
): UserSession {
  const issuedAt = nowIso();
  let expiresAt: string | undefined;

  if (opts?.ttlMinutes && Number.isFinite(opts.ttlMinutes)) {
    const ttlMs = Number(opts.ttlMinutes) * 60 * 1000;
    const expiry = new Date(Date.now() + ttlMs);
    expiresAt = expiry.toISOString();
  }

  return {
    user: identity,
    sessionId: opts?.sessionId ?? null,
    issuedAt,
    expiresAt,
    device: opts?.device,
  };
}

export function isAuthenticated(
  session: UserSession | null | undefined,
): boolean {
  if (!session || !session.user) return false;

  if (session.expiresAt) {
    const expiry = new Date(session.expiresAt).getTime();
    if (Number.isFinite(expiry) && expiry <= Date.now()) {
      return false;
    }
  }

  return true;
}

export function toJSON(session: UserSession): string {
  return JSON.stringify(session);
}

export function fromJSON(
  payload: string | null | undefined,
): UserSession | null {
  if (!payload) return null;
  try {
    const parsed = JSON.parse(payload) as UserSession;
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
 // Local storage helpers (safe no-ops on server)
// ---------------------------------------------------------------------------

export function getStoredSession(): UserSession | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return fromJSON(raw);
  } catch {
    return null;
  }
}

export function saveSession(session: UserSession | null): void {
  if (!isBrowser()) return;
  try {
    if (!session) {
      window.localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }
    window.localStorage.setItem(AUTH_STORAGE_KEY, toJSON(session));
  } catch {
    // Swallow errors – storage failures should never break the UI.
  }
}

export function clearStoredSession(): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Aggregated export for legacy imports
// ---------------------------------------------------------------------------

export const User = {
  createIdentity,
  touchIdentity,
  isAdmin,
  isSuperAdmin,
  createSession,
  isAuthenticated,
  getStoredSession,
  saveSession,
  clearStoredSession,
};

export default User;
