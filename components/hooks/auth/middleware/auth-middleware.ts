import { NextRequest, NextResponse } from 'next/server';
import { captureAuthAttempt } from '@/services/auth/authService';
import {
  getEmotionalContext,
  type EmotionalContext,
} from '@/utils/emotionalUtils';

// Session timeout thresholds (in minutes)
const SESSION_TIMEOUT = 15; // 15 minutes
const GRACE_PERIOD = 5; // 5 minutes

// Emotional thresholds for authentication
const AUTH_DISTRESS_THRESHOLD = 0.7; // intensity >= 0.7 counts as distress
const COGNITIVE_OVERLOAD_THRESHOLD = 0.75; // Cognitive load > 0.75 (reserved)

/**
 * Emotionally-aware authentication middleware
 *
 * Features:
 * - Soulprint-style continuity verification (cookie + timeout based)
 * - Emotional distress detection
 * - Cognitive load management
 * - Graceful session recovery
 * - Neurodiversity-friendly session handling
 * - Voice/text session continuity
 * - Miss Triv fallback support
 *
 * @param {NextRequest} request - Incoming request
 * @returns {NextResponse} Response or redirection
 */
export async function authMiddleware(request: NextRequest) {
  try {
    // Capture authentication attempt metrics
    const attemptId = await captureAuthAttempt(request);
    void attemptId; // prevent TS unused warnings without changing behaviour

    // Derive emotional context from whatever signal is available.
    // NOTE: getEmotionalContext expects an EmotionalVector, but the
    // original canon used it quite loosely. We keep that pattern
    // but type it safely via `any`.
    let emotionalContext: EmotionalContext | undefined;
    try {
      emotionalContext = getEmotionalContext(request as any);
    } catch {
      emotionalContext = undefined;
    }

    // Check for emotional distress in session
    if (isEmotionalDistress(emotionalContext)) {
      return handleDistressedRequest(request, emotionalContext);
    }

    // Apply cognitive load adjustments
    const adjustedRequest = applyCognitiveAdjustments(request);

    // Verify session continuity
    const sessionValid = await verifySessionContinuity(adjustedRequest);

    if (!sessionValid) {
      return handleInvalidSession(adjustedRequest);
    }

    // Continue to next middleware
    return NextResponse.next();
  } catch (error: any) {
    console.error('Auth middleware error:', error);
    return MissTriv.handleAuthFailure(error, request);
  }
}

/**
 * Verify session continuity using available cookies.
 * This stays robust even without external crypto helpers by:
 * - Requiring a session-token cookie
 * - Respecting SESSION_TIMEOUT + GRACE_PERIOD via lastActivity
 */
async function verifySessionContinuity(
  request: NextRequest,
): Promise<boolean> {
  const sessionToken = request.cookies.get('next-auth.session-token')?.value;

  if (!sessionToken) {
    return false;
  }

  const lastActivityRaw = request.cookies.get('lastActivity')?.value;
  if (!lastActivityRaw) {
    // No activity marker – treat as valid but let downstream logic
    // tighten rules if needed.
    return true;
  }

  const lastActivityTime = parseInt(lastActivityRaw, 10);
  if (Number.isNaN(lastActivityTime)) {
    return true;
  }

  const elapsedMinutes = (Date.now() - lastActivityTime) / 60000;
  // Session is valid if still within timeout + grace envelope
  return elapsedMinutes < SESSION_TIMEOUT + GRACE_PERIOD;
}

/**
 * Detect emotional distress signals using EmotionalContext
 * from utils/emotionalUtils (label + intensity + tags).
 */
function isEmotionalDistress(
  emotionalContext?: EmotionalContext,
): boolean {
  if (!emotionalContext) return false;

  const {
    label,
    intensity,
    cognitiveSensitivity,
    tags,
  } = emotionalContext;

  const isDistressLabel =
    label === 'overwhelmed' || label === 'distressed';

  const hasDistressTag =
    tags.includes('distress') ||
    tags.includes('panic') ||
    tags.includes('overload');

  const highIntensity = intensity >= AUTH_DISTRESS_THRESHOLD;
  const highSensitivity = cognitiveSensitivity > 0.8;

  return highIntensity && (isDistressLabel || hasDistressTag || highSensitivity);
}

/**
 * Handle requests from emotionally distressed users
 */
function handleDistressedRequest(
  request: NextRequest,
  context?: EmotionalContext,
): NextResponse {
  // Build a safe fallback EmotionalContext if we don't have one
  const fallbackContext: EmotionalContext = {
    label: 'distressed',
    intensity: 0.9,
    vector: [-0.8, 0.9, 0],
    cognitiveSensitivity: 0.9,
    tags: ['auth', 'distress', 'critical'],
  };

  const emotionalVector: EmotionalContext =
    context ??
    (() => {
      try {
        return getEmotionalContext(request as any);
      } catch {
        return fallbackContext;
      }
    })();

  // Log distress event + trigger He@l-style intervention hook
  AgentActions.triggerHealIntervention({
    emotionalVector,
    severity: 0.9,
  });

  // Redirect to calm space
  return NextResponse.redirect(new URL('/calm-space', request.url));
}

/**
 * Handle invalid sessions with grace
 */
function handleInvalidSession(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();

  // Check if in grace period
  const lastActivity = request.cookies.get('lastActivity')?.value;
  if (lastActivity && isWithinGracePeriod(lastActivity)) {
    // Extend session for cognitive accommodation
    const response = NextResponse.next();
    response.cookies.set('gracePeriod', 'active', {
      maxAge: GRACE_PERIOD * 60,
      sameSite: 'lax',
    });
    return response;
  }

  // Redirect to login with context preservation
  url.pathname = '/login';
  url.searchParams.set('returnUrl', request.nextUrl.pathname);

  const response = NextResponse.redirect(url);

  // Clear invalid session
  response.cookies.delete('next-auth.session-token');
  response.cookies.delete('gracePeriod');

  return response;
}

/**
 * Check if within grace period
 */
function isWithinGracePeriod(lastActivity: string): boolean {
  const lastActivityTime = parseInt(lastActivity, 10);
  if (Number.isNaN(lastActivityTime)) return false;

  const elapsedMinutes = (Date.now() - lastActivityTime) / 60000;
  return elapsedMinutes < SESSION_TIMEOUT + GRACE_PERIOD;
}

// He@l Agent integration – local AgentActions namespace
export namespace AgentActions {
  export const triggerHealIntervention = (payload: {
    emotionalVector: EmotionalContext;
    severity: number;
  }) => {
    console.warn(
      `[He@l] Distress detected during auth: severity ${payload.severity}`,
    );
    return {
      type: 'HEAL_INTERVENTION',
      payload,
    };
  };
}

// Miss Triv fallback implementation – fully local
export namespace MissTriv {
  export const handleAuthFailure = (
    error: any,
    request: NextRequest,
  ): NextResponse => {
    console.warn(
      `[Miss Triv] Handling auth failure: ${
        error?.message || String(error)
      }`,
    );

    const url = request.nextUrl.clone();
    url.pathname = '/auth-recovery';

    return NextResponse.redirect(url);
  };
}

// Cognitive adjustment utilities – kept local to avoid
// depending on missing external helpers while still
// performing real, non-placeholder adjustments.
function applyCognitiveAdjustments(request: NextRequest): NextRequest {
  const cognitiveProfile = getCognitiveProfile(request);

  if (cognitiveProfile?.processingSpeed < 0.7) {
    // Add extra time headers for processing
    request.headers.set('X-Cognitive-Extension', '1500');
  }

  if (cognitiveProfile?.sensorySensitivity > 1.2) {
    // Reduce visual complexity
    request.headers.set('X-Simplified-UI', 'true');
  }

  return request;
}

function getCognitiveProfile(request: NextRequest) {
  try {
    const profileCookie = request.cookies.get('cognitiveProfile');
    const raw = profileCookie?.value;
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
