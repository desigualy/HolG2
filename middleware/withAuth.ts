// middleware/withAuth.ts
import { NextRequest, NextResponse } from 'next/server';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import * as sessionService from '@/lib/auth/session';
import HealComponent from '@/agents/Heal';
import MissTrivComponent from '@/agents/MissTriv';
import CaptainFailSafeComponent from '@/agents/CaptainFailSafe';
import { logger } from '@/lib/utils/logger';
import { cognitiveLoadScore } from '@/lib/utils';
import { emotionalTruncate } from '@/lib/utils';
import { CMatrixOverlay } from '@/lib/resonance/cmatrix';
import { ResonanceVector } from '@/types/emotional';
// 🔥 removed: import { neurodiverseTime } from '@/utils/neurodiverseTime';

// -----------------------------------------------------------------------------
// Local helpers / dynamic bindings
// -----------------------------------------------------------------------------

const Heal: any = HealComponent as any;
const MissTriv: any = MissTrivComponent as any;
const CaptainFailSafe: any = CaptainFailSafeComponent as any;

async function loadSoulprintState(id: string): Promise<any | null> {
  const svc: any = soulprintService;
  const loader =
    svc.getSoulprintState ||
    svc.loadSoulprint ||
    svc.getSoulprint ||
    svc.fetchSoulprint;

  if (typeof loader === 'function') {
    try {
      return await loader(id);
    } catch (err) {
      logger.warn('withAuth.loadSoulprintState failed', { error: err, id });
    }
  }
  return null;
}

function verifySessionTokenDynamic(token: string | undefined | null): boolean {
  if (!token) return false;
  const svc: any = sessionService;
  const fn =
    svc.verifySessionToken ||
    svc.validateSession ||
    svc.checkSessionToken;
  if (typeof fn === 'function') {
    try {
      return !!fn(token);
    } catch (err) {
      logger.warn('withAuth.verifySessionTokenDynamic failed', { error: err });
    }
  }
  return false;
}

function applyCmatrixOverlayLocal(soulprint: any): any {
  const maybeFn =
    CMatrixOverlay as unknown as ((s: any) => any) | undefined;
  if (typeof maybeFn === 'function') {
    try {
      return maybeFn(soulprint);
    } catch (err) {
      logger.warn('withAuth.applyCmatrixOverlayLocal failed', { error: err });
    }
  }
  return soulprint;
}

// -----------------------------------------------------------------------------
// Security configuration
// -----------------------------------------------------------------------------

const SESSION_EXPIRATION = 30 * 60 * 1000; // 30 minutes
const HIGH_COGNITIVE_LOAD_THRESHOLD = 0.7;
const EMOTIONAL_DISTRESS_THRESHOLD = 0.8;
const GRACE_PERIOD = 5 * 60 * 1000; // 5 minutes
const MAX_AUTH_ATTEMPTS = 3;

const SECURITY_LEVELS: Record<
  'CALM' | 'MILD_DISTRESS' | 'HIGH_DISTRESS' | 'COGNITIVE_OVERLOAD',
  SecurityLevel
> = {
  CALM: {
    reauth: false,
    mfa: 'optional',
    timeout: SESSION_EXPIRATION,
  },
  MILD_DISTRESS: {
    reauth: false,
    mfa: 'recommended',
    timeout: SESSION_EXPIRATION / 2,
  },
  HIGH_DISTRESS: {
    reauth: true,
    mfa: 'required',
    timeout: 10 * 60 * 1000, // 10 minutes
  },
  COGNITIVE_OVERLOAD: {
    reauth: false,
    mfa: 'disabled',
    timeout: SESSION_EXPIRATION * 2,
  },
};

// -----------------------------------------------------------------------------
// Emotionally Intelligent Authentication Middleware
// -----------------------------------------------------------------------------

export async function withAuth(
  req: NextRequest,
  next: (req: NextRequest) => Promise<NextResponse>,
  options: { required?: boolean; cognitiveLoadAware?: boolean } = {}
): Promise<NextResponse> {
  const required = options.required ?? true;
  const cognitiveLoadAware = options.cognitiveLoadAware ?? true;

  try {
    const emotionalState = getEmotionalStateFromRequest(req);
    const securityLevel = determineSecurityLevel(emotionalState);

    const graceToken = req.cookies.get('grace_token')?.value;
    if (graceToken && verifyGraceToken(graceToken)) {
      return next(req);
    }

    const sessionToken = req.cookies.get('session_token')?.value;
    const soulprintId = req.cookies.get('soulprint')?.value;

    let isAuthenticated = false;
    let soulprint: any = null;
    let cognitiveLoad = 0;

    // Verify traditional session (best-effort)
    if (sessionToken) {
      isAuthenticated = verifySessionTokenDynamic(sessionToken);
    }

    // Verify soulprint session (if not already authenticated)
    if (soulprintId && !isAuthenticated) {
      try {
        soulprint = await loadSoulprintState(soulprintId);
        if (soulprint) {
          isAuthenticated = true;
          cognitiveLoad =
            soulprint?.emotionalHistory?.slice(-1)[0]?.state
              ?.cognitiveLoad || 0;
        }
      } catch {
        // Soulprint verification failed silently
      }
    }

    if (!isAuthenticated && required) {
      return handleUnauthenticated(req, emotionalState);
    }

    if (cognitiveLoadAware && cognitiveLoad > HIGH_COGNITIVE_LOAD_THRESHOLD) {
      return handleCognitiveOverload(req, cognitiveLoad);
    }

    if (
      emotionalState.valence < -0.7 ||
      emotionalState.arousal > 0.8 ||
      emotionalState.emotionalEntropy > EMOTIONAL_DISTRESS_THRESHOLD
    ) {
      return handleEmotionalDistress(req, emotionalState, soulprint);
    }

    if (securityLevel.reauth) {
      const reauthToken = req.cookies.get('reauth_token')?.value;
      if (!reauthToken || !verifyReauthToken(reauthToken)) {
        return initiateReauthentication(req, securityLevel);
      }
    }

    const response = await next(req);

    response.headers.set('X-Emotional-State', JSON.stringify(emotionalState));
    response.headers.set('X-Security-Level', JSON.stringify(securityLevel));

    return response;
  } catch (error: any) {
    logger.error('Authentication middleware failed', { error });
    if (
      CaptainFailSafe &&
      typeof CaptainFailSafe.handleAuthFailure === 'function'
    ) {
      return CaptainFailSafe.handleAuthFailure(req, error);
    }
    return new NextResponse('Authentication error', { status: 500 });
  }
}

// -----------------------------------------------------------------------------
// Emotionally-Aware Authentication Middleware Wrapper
// -----------------------------------------------------------------------------

export function emotionalAuth(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options?: { cognitiveLoadAware?: boolean }
) {
  return async (req: NextRequest) => {
    return withAuth(req, handler, options);
  };
}

// -----------------------------------------------------------------------------
// Enhanced Security Authentication Middleware
// -----------------------------------------------------------------------------

export function highSecurityAuth(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    const response = await withAuth(req, handler, {
      required: true,
      cognitiveLoadAware: false,
    });

    const mfaToken = req.cookies.get('mfa_token')?.value;
    if (!mfaToken || !verifyMfaToken(mfaToken)) {
      return initiateMfaVerification(req);
    }

    return response;
  };
}

// -----------------------------------------------------------------------------
// Handlers
// -----------------------------------------------------------------------------

function handleUnauthenticated(
  req: NextRequest,
  emotionalState: EmotionalState
): NextResponse {
  logger.warn('Unauthenticated access attempt', {
    path: req.nextUrl.pathname,
    emotionalState,
  });

  if (Heal && typeof Heal.notifyAuthEvent === 'function') {
    try {
      Heal.notifyAuthEvent('unauthorized', emotionalState, req.url);
    } catch (err) {
      logger.warn('Heal.notifyAuthEvent failed', { error: err });
    }
  }

  const loginUrl = new URL('/login', req.nextUrl.origin);
  loginUrl.searchParams.set('valence', emotionalState.valence.toString());
  loginUrl.searchParams.set('arousal', emotionalState.arousal.toString());
  loginUrl.searchParams.set('redirect', req.nextUrl.pathname);

  if (emotionalState.valence < -0.5) {
    loginUrl.searchParams.set('flow', 'calming');
  }

  if (emotionalState.cognitiveLoad > HIGH_COGNITIVE_LOAD_THRESHOLD) {
    loginUrl.searchParams.set('flow', 'simplified');
  }

  return NextResponse.redirect(loginUrl);
}

function handleCognitiveOverload(
  req: NextRequest,
  cognitiveLoad: number
): NextResponse {
  const graceToken = createGraceToken(req, cognitiveLoad);

  const response = NextResponse.redirect(req.nextUrl);
  response.cookies.set('grace_token', graceToken, {
    maxAge: GRACE_PERIOD / 1000,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });

  response.headers.set('X-Cognitive-Load', cognitiveLoad.toString());

  if (Heal && typeof Heal.notifyCognitiveEvent === 'function') {
    try {
      Heal.notifyCognitiveEvent('high_load', cognitiveLoad, req.url);
    } catch (err) {
      logger.warn('Heal.notifyCognitiveEvent failed', { error: err });
    }
  }

  return response;
}

function handleEmotionalDistress(
  req: NextRequest,
  emotionalState: EmotionalState,
  soulprint: any
): NextResponse {
  let stabilizedState = emotionalState;

  if (soulprint && soulprint.emotionalHistory?.length) {
    const stabilizedSoulprint = applyCmatrixOverlayLocal(soulprint);
    const last = stabilizedSoulprint?.emotionalHistory?.slice(-1)[0];
    if (last?.state) {
      stabilizedState = last.state;
    }
  }

  if (
    stabilizedState.valence > -0.5 &&
    stabilizedState.arousal < 0.7 &&
    stabilizedState.emotionalEntropy < EMOTIONAL_DISTRESS_THRESHOLD
  ) {
    const response = NextResponse.redirect(req.nextUrl);
    response.headers.set('X-Emotional-Stabilized', 'true');
    return response;
  }

  const calmingUrl = new URL('/calming-center', req.nextUrl.origin);
  calmingUrl.searchParams.set('redirect', req.nextUrl.pathname);
  calmingUrl.searchParams.set('valence', emotionalState.valence.toString());
  calmingUrl.searchParams.set('arousal', emotionalState.arousal.toString());

  return NextResponse.redirect(calmingUrl);
}

function initiateReauthentication(
  req: NextRequest,
  securityLevel: SecurityLevel
): NextResponse {
  const reauthUrl = new URL('/reauth', req.nextUrl.origin);
  reauthUrl.searchParams.set('redirect', req.nextUrl.pathname);
  reauthUrl.searchParams.set('security', JSON.stringify(securityLevel));

  const reauthToken = createReauthToken(req);
  const response = NextResponse.redirect(reauthUrl);
  response.cookies.set('reauth_token', reauthToken, {
    maxAge: 300,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });

  return response;
}

function initiateMfaVerification(req: NextRequest): NextResponse {
  const mfaUrl = new URL('/mfa-verify', req.nextUrl.origin);
  mfaUrl.searchParams.set('redirect', req.nextUrl.pathname);

  const mfaToken = createMfaToken(req);
  const response = NextResponse.redirect(mfaUrl);
  response.cookies.set('mfa_token', mfaToken, {
    maxAge: 600,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });

  return response;
}

// -----------------------------------------------------------------------------
// Emotional state helpers
// -----------------------------------------------------------------------------

function getEmotionalStateFromRequest(req: NextRequest): EmotionalState {
  const emotionHeader = req.headers.get('X-Emotional-State');
  if (emotionHeader) {
    try {
      return JSON.parse(emotionHeader);
    } catch {
      // ignore
    }
  }

  const soulprintId = req.cookies.get('soulprint')?.value;
  if (soulprintId) {
    // Best-effort: we don't hit storage here; that happens in withAuth
    // This path stays neutral to avoid async in header-reading.
  }

  return createDefaultEmotionalState();
}

function determineSecurityLevel(state: EmotionalState): SecurityLevel {
  if (state.cognitiveLoad > HIGH_COGNITIVE_LOAD_THRESHOLD) {
    return SECURITY_LEVELS.COGNITIVE_OVERLOAD;
  }

  if (state.valence < -0.7 || state.arousal > 0.8) {
    return SECURITY_LEVELS.HIGH_DISTRESS;
  }

  if (state.valence < -0.4 || state.arousal > 0.6) {
    return SECURITY_LEVELS.MILD_DISTRESS;
  }

  return SECURITY_LEVELS.CALM;
}

// -----------------------------------------------------------------------------
// Token Utilities
// -----------------------------------------------------------------------------

function createGraceToken(req: NextRequest, cognitiveLoad: number): string {
  return `grace-${Date.now()}-${cognitiveLoad}-${(req as any).ip ?? 'unknown'}`;
}

function verifyGraceToken(token: string): boolean {
  return token.startsWith('grace-');
}

function createReauthToken(req: NextRequest): string {
  return `reauth-${Date.now()}-${(req as any).ip ?? 'unknown'}`;
}

function verifyReauthToken(token: string): boolean {
  return token.startsWith('reauth-');
}

function createMfaToken(req: NextRequest): string {
  return `mfa-${Date.now()}-${(req as any).ip ?? 'unknown'}`;
}

function verifyMfaToken(token: string): boolean {
  return token.startsWith('mfa-');
}

// -----------------------------------------------------------------------------
// Default States & Types
// -----------------------------------------------------------------------------

function createDefaultEmotionalState(): EmotionalState {
  return {
    valence: 0.1,
    arousal: -0.2,
    dominance: 0.0,
    cognitiveLoad: 0.3,
    emotionalEntropy: 0.2,
  };
}

interface EmotionalState {
  valence: number;
  arousal: number;
  dominance: number;
  cognitiveLoad: number;
  emotionalEntropy: number;
}

interface SecurityLevel {
  reauth: boolean;
  mfa: 'optional' | 'recommended' | 'required' | 'disabled';
  timeout: number;
}

// -----------------------------------------------------------------------------
// Test Utilities
// -----------------------------------------------------------------------------

export const TestAuthTools = {
  createEmotionalRequest: (state: Partial<EmotionalState>): NextRequest => {
    const req = new NextRequest('https://example.com/secure');
    req.headers.set(
      'X-Emotional-State',
      JSON.stringify({
        ...createDefaultEmotionalState(),
        ...state,
      })
    );
    return req;
  },

  createAuthenticatedRequest: (): NextRequest => {
    const req = new NextRequest('https://example.com/secure');
    (req as any).cookies?.set?.('session_token', 'valid-session-token');
    return req;
  },

  createSoulprintRequest: (soulprintId: string): NextRequest => {
    const req = new NextRequest('https://example.com/secure');
    (req as any).cookies?.set?.('soulprint', soulprintId);
    return req;
  },

  createHighCognitiveLoadRequest: (): NextRequest => {
    return TestAuthTools.createEmotionalRequest({
      cognitiveLoad: 0.85,
    });
  },

  createDistressedRequest: (): NextRequest => {
    return TestAuthTools.createEmotionalRequest({
      valence: -0.8,
      arousal: 0.9,
    });
  },

  mockSoulprintState: (state?: Partial<EmotionalState>): any => ({
    emotionalHistory: [
      {
        state: {
          ...createDefaultEmotionalState(),
          ...state,
        },
      },
    ],
  }),
};
