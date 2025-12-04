// services/auth/authService.ts
import { NextRequest } from 'next/server';
import { WhisperProtocol } from '@/lib/security/whisperProtocol';

// Local structural type – we only pass it through, not inspect deeply
type ResonanceState = {
  entropy?: number;
  valence?: number;
  arousal?: number;
  [key: string]: any;
};

/**
 * Local auth attempt persistence
 * Real world: back this with an API route or Supabase table (`auth_attempts`).
 */
async function storeAuthAttempt(attempt: {
  timestamp: number;
  ip: string;
  path: string;
  method: string;
  userAgent: string;
  emotionalState?: ResonanceState;
  cognitiveProfile: any;
}): Promise<string> {
  try {
    const endpoint = process.env.AUTH_AUDIT_ENDPOINT ?? '/api/auth/attempts';

    // Fire-and-forget style logging
    await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(attempt),
    });
  } catch (error) {
    console.error('Failed to persist auth attempt', error);
  }

  // Fallback ID if backend doesn’t return one
  return `auth-${attempt.timestamp}`;
}

/**
 * Encryption helper using WhisperProtocol when available,
 * falling back to base64 to keep things deterministic.
 */
const encryptData = (payload: string): string => {
  try {
    const key = process.env.AUTH_ENCRYPTION_KEY;

    const maybeEncrypted =
      (WhisperProtocol as any).encrypt?.(payload, key) ??
      (WhisperProtocol as any).seal?.(payload, key);

    if (typeof maybeEncrypted === 'string') {
      return maybeEncrypted;
    }
  } catch (error) {
    console.error(
      'WhisperProtocol encrypt failed, falling back to base64',
      error,
    );
  }

  try {
    if (typeof btoa !== 'undefined') {
      return btoa(payload);
    }
  } catch {
    // ignore
  }

  // Absolute last-ditch fallback
  return payload;
};

/**
 * Capture authentication attempt for security and analytics
 */
export async function captureAuthAttempt(request: NextRequest): Promise<string> {
  const attempt = {
    timestamp: Date.now(),
    ip: request.ip || request.headers.get('x-forwarded-for') || 'unknown',
    path: request.nextUrl.pathname,
    method: request.method,
    userAgent: request.headers.get('user-agent') || 'unknown',
    emotionalState: getEmotionalContext(request),
    cognitiveProfile: getCognitiveProfile(request),
  };

  const attemptId = await storeAuthAttempt(attempt);

  // Encrypt sensitive data
  return encryptData(
    JSON.stringify({
      id: attemptId,
      timestamp: attempt.timestamp,
    }),
  );
}

/**
 * Get emotional context from request headers
 */
export function getEmotionalContext(
  request: NextRequest,
): ResonanceState | undefined {
  const contextHeader = request.headers.get('X-Emotional-Context');

  if (!contextHeader) return undefined;

  try {
    return JSON.parse(contextHeader) as ResonanceState;
  } catch {
    return undefined;
  }
}

/**
 * Get cognitive profile from cookies
 */
export function getCognitiveProfile(request: NextRequest) {
  const profileCookie = request.cookies.get('cognitiveProfile');
  return profileCookie ? JSON.parse(profileCookie.value) : null;
}
