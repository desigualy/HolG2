// lib/soulprint.ts
import { resonanceCache as cache } from '@/utils/cache';

/**
 * Onboarding state for a soulprint.
 * Minimal canon-aligned shape – can carry extra fields as needed.
 */
export interface OnboardingState {
  soulprint: string;
  step?: string;
  completedAt?: string | null;
  preferences?: Record<string, unknown>;
  [key: string]: unknown;
}

const ONBOARDING_KEY = 'onboarding-state';
const ONBOARDING_CACHE_TTL = 1000 * 60 * 60 * 24; // 24 hours

// EmotionalVector = [valence, arousal, dominance]
const NEUTRAL_EMOTIONAL_VECTOR: [number, number, number] = [0, 0, 0];

/**
 * Save onboarding state for a given soulprint.
 * Uses local cache for instant reads and POSTs to the server.
 */
export const saveOnboardingState = async (
  state: OnboardingState,
  sessionToken?: string
): Promise<void> => {
  try {
    // Cache locally for immediate access
    cache.set(
      `${ONBOARDING_KEY}:${state.soulprint}`,
      state,
      ONBOARDING_CACHE_TTL,
      NEUTRAL_EMOTIONAL_VECTOR
    );

    // Persist to server
    await fetch('/api/user/onboarding', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {})
      },
      body: JSON.stringify(state)
    });
  } catch (error) {
    throw new Error('Failed to save your progress', {
      cause: error as Error
    });
  }
};

export const loadOnboardingState = async (
  soulprint: string,
  sessionToken?: string
): Promise<OnboardingState | null> => {
  try {
    // Check local cache first
    const cached = cache.get(`${ONBOARDING_KEY}:${soulprint}`);
    if (cached) return cached as OnboardingState;

    // Fetch from server
    const response = await fetch(`/api/user/onboarding?sp=${encodeURIComponent(soulprint)}`, {
      headers: {
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {})
      }
    });

    if (!response.ok) return null;

    const data = (await response.json()) as OnboardingState;

    // Rehydrate cache
    cache.set(
      `${ONBOARDING_KEY}:${soulprint}`,
      data,
      ONBOARDING_CACHE_TTL,
      NEUTRAL_EMOTIONAL_VECTOR
    );

    return data;
  } catch (error) {
    throw new Error('Unable to load your progress', {
      cause: error as Error
    });
  }
};

// ========================================================================
// Session persistence helpers
// ========================================================================

export interface SessionState<T = any> {
  soulprint: string;
  key: string;
  data: T;
  timestamp: number;
  resonance?: number;
}

export const persistSession = async <T>(state: SessionState<T>): Promise<void> => {
  try {
    // Local fallback
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem(
        `session::${state.key}::${state.soulprint}`,
        JSON.stringify(state)
      );
    }

    // Server persist
    const response = await fetch('/api/session/persist', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Soulprint': state.soulprint
      },
      body: JSON.stringify(state)
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    throw new Error('Unable to save your session', { cause: error as Error });
  }
};

export const restoreSession = async <T>(
  soulprint: string,
  key: string
): Promise<SessionState<T> | null> => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const localData = localStorage.getItem(`session::${key}::${soulprint}`);
      if (localData) return JSON.parse(localData) as SessionState<T>;
    }

    const response = await fetch(`/api/session/restore?key=${encodeURIComponent(key)}`, {
      headers: { 'X-Soulprint': soulprint }
    });

    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    return (await response.json()) as SessionState<T>;
  } catch (error) {
    throw new Error('Session restore failed', { cause: error as Error });
  }
};

export const clearSession = async (
  soulprint: string,
  key: string
): Promise<void> => {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(`session::${key}::${soulprint}`);
    }

    await fetch(`/api/session/clear?key=${encodeURIComponent(key)}`, {
      method: 'DELETE',
      headers: { 'X-Soulprint': soulprint }
    });
  } catch (error) {
    throw new Error('Could not clear session', { cause: error as Error });
  }
};

// ========================================================================
// Memory layer
// ========================================================================

export type MemoryData = Record<string, unknown>;

export interface MemoryMetadata {
  soulprint: string;
  key: string;
  created: number;
  lastAccessed: number;
  lastModified: number;
  ttl: number;
  size: number;
  resonanceScore?: number;
}

export const recallMemory = async <T extends MemoryData>(
  soulprint: string,
  key: string,
  sessionToken?: string
): Promise<{ data: T | null; metadata: MemoryMetadata | null }> => {
  try {
    const response = await fetch(`/api/memory/recall?key=${encodeURIComponent(key)}`, {
      headers: {
        'X-Soulprint': soulprint,
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {})
      }
    });

    if (!response.ok) {
      if (response.status === 404) return { data: null, metadata: null };
      throw new Error(`HTTP ${response.status}`);
    }

    return (await response.json()) as {
      data: T | null;
      metadata: MemoryMetadata | null;
    };
  } catch (error) {
    throw new Error('Memory recall failed', { cause: error as Error });
  }
};

export const storeMemory = async <T extends MemoryData>(
  soulprint: string,
  key: string,
  data: T,
  sessionToken?: string,
  ttl = 1000 * 60 * 60 * 24 * 7
): Promise<MemoryMetadata> => {
  try {
    const response = await fetch('/api/memory/store', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Soulprint': soulprint,
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {})
      },
      body: JSON.stringify({ key, data, ttl })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    return (await response.json()) as MemoryMetadata;
  } catch (error) {
    throw new Error('Memory storage failed', { cause: error as Error });
  }
};

export const forgetMemory = async (
  soulprint: string,
  key: string,
  sessionToken?: string
): Promise<void> => {
  try {
    const response = await fetch('/api/memory/forget', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'X-Soulprint': soulprint,
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {})
      },
      body: JSON.stringify({ key })
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
  } catch (error) {
    throw new Error('Memory deletion failed', { cause: error as Error });
  }
};
