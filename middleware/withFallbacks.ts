// middleware/withFallbacks.ts
import { NextRequest, NextResponse } from 'next/server';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import MissTrivComponent from '@/agents/MissTriv';
import CaptainFailSafeComponent from '@/agents/CaptainFailSafe';
import * as DogsBodIModule from '@/agents/DogsBodI';
import HealComponent from '@/agents/Heal';
import OracleComponent from '@/agents/Oracle';
import { logger } from '@/lib/utils/logger';
import { CMatrixOverlay } from '@/lib/resonance/cmatrix';
import neurodiverseTime from '@/utils/neurodiverseTime';
import { cognitiveLoadScore } from '@/lib/utils';
import { emotionalTruncate } from '@/lib/utils';

// -----------------------------------------------------------------------------
// Local structural types
// -----------------------------------------------------------------------------

type ResonanceVector = [number, number, number];

interface EmotionalStateSnapshot {
  valence: number;
  arousal: number;
  dominance: number;
  cognitiveLoad: number;
  emotionalEntropy: number;
}

// -----------------------------------------------------------------------------
// Dynamic bindings to agents/services
// -----------------------------------------------------------------------------

const MissTriv: any = MissTrivComponent as any;
const CaptainFailSafe: any = CaptainFailSafeComponent as any;
// Support both `export const DogsBodI` and `export default`
const DogsBodI: any = (DogsBodIModule as any).DogsBodI || (DogsBodIModule as any);
const Heal: any = HealComponent as any;
const Oracle: any = OracleComponent as any;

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
      logger.warn('withFallbacks.loadSoulprintState failed', { error: err, id });
    }
  }

  return null;
}

function applyCmatrixOverlayLocal(soulprint: any): any {
  const maybeFn =
    CMatrixOverlay as unknown as ((s: any) => any) | undefined;

  if (typeof maybeFn === 'function') {
    try {
      return maybeFn(soulprint);
    } catch (err) {
      logger.warn('withFallbacks.applyCmatrixOverlayLocal failed', {
        error: err,
      });
    }
  }

  return soulprint;
}

// -----------------------------------------------------------------------------
// Fallback configuration
// -----------------------------------------------------------------------------

const FALLBACK_CHAIN = {
  'Ch@': ['ScribeNet', 'MissTriv'],
  MsTravElle: ['DreamLoop', 'Oracle-mod', 'MissTriv'],
  default: ['MissTriv', 'CaptainFailSafe'],
} as const;

const ERROR_CLASSIFICATION = {
  TIMEOUT: 504,
  UNRESPONSIVE: 503,
  CRITICAL: 500,
  EMOTIONAL_DISTRESS: 423,
  COGNITIVE_OVERLOAD: 425,
} as const;

const MAX_RETRIES = 2;
const EMOTIONAL_ENTROPY_THRESHOLD = 0.8;
const COGNITIVE_LOAD_THRESHOLD = 0.75;

// -----------------------------------------------------------------------------
// Core Fallback Middleware
// -----------------------------------------------------------------------------

export async function withFallbacks(
  req: NextRequest,
  next: (req: NextRequest) => Promise<NextResponse>,
  options: {
    emotionalAwareness?: boolean;
    cognitiveSensitivity?: boolean;
  } = {}
): Promise<NextResponse> {
  const emotionalAwareness = options.emotionalAwareness ?? true;
  const cognitiveSensitivity = options.cognitiveSensitivity ?? true;

  let soulprint: any = null;
  let resonanceVector: ResonanceVector = [0, 0, 0];

  try {
    // Retrieve soulprint for emotional context (best-effort)
    const soulprintId = req.cookies.get('soulprint')?.value;
    if (soulprintId) {
      soulprint = await loadSoulprintState(soulprintId);
      resonanceVector = soulprint?.resonanceVector || [0, 0, 0];
    }

    const lastState: EmotionalStateSnapshot | undefined =
      soulprint?.emotionalHistory?.slice(-1)[0]?.state;

    // Cognitive overload handling
    if (
      cognitiveSensitivity &&
      lastState?.cognitiveLoad &&
      lastState.cognitiveLoad > COGNITIVE_LOAD_THRESHOLD
    ) {
      return handleCognitiveOverload(req);
    }

    // Emotional distress handling
    if (
      emotionalAwareness &&
      lastState?.emotionalEntropy &&
      lastState.emotionalEntropy > EMOTIONAL_ENTROPY_THRESHOLD
    ) {
      return handleEmotionalDistress(req, soulprint);
    }

    // Attempt primary handler with resonance-aware retries
    return await attemptWithRetries(req, next, resonanceVector);
  } catch (primaryError: any) {
    const errorType = classifyError(primaryError);
    logger.warn('Primary handler failed', {
      error: primaryError,
      path: req.nextUrl.pathname,
      errorType,
    });

    return initiateFallbackChain(req, primaryError, errorType, soulprint);
  }
}

// -----------------------------------------------------------------------------
// Attempts request with resonance-aware retries
// -----------------------------------------------------------------------------

async function attemptWithRetries(
  req: NextRequest,
  next: (req: NextRequest) => Promise<NextResponse>,
  resonanceVector: ResonanceVector,
  attempt = 0
): Promise<NextResponse> {
  try {
    return await next(req);
  } catch (error) {
    if (attempt >= MAX_RETRIES) throw error;

    const stability = Math.sqrt(
      resonanceVector[0] ** 2 +
        resonanceVector[1] ** 2 +
        resonanceVector[2] ** 2
    );

    const backoff = 200 * (attempt + 1) * (1.5 - stability);

    await new Promise(resolve => setTimeout(resolve, backoff));

    return attemptWithRetries(req, next, resonanceVector, attempt + 1);
  }
}

// -----------------------------------------------------------------------------
// Initiates fallback chain
// -----------------------------------------------------------------------------

async function initiateFallbackChain(
  req: NextRequest,
  error: any,
  errorType: number,
  soulprint: any
): Promise<NextResponse> {
  const agent = detectAgent(req);
  const fallbacks =
    FALLBACK_CHAIN[agent as keyof typeof FALLBACK_CHAIN] ||
    FALLBACK_CHAIN.default;

  logger.warn('Initiating fallback chain', {
    agent,
    fallbacks,
    error: String(error?.message ?? error),
    path: req.nextUrl.pathname,
    errorType,
  });

  let workingSoulprint = soulprint;

  if (
    errorType === ERROR_CLASSIFICATION.EMOTIONAL_DISTRESS &&
    workingSoulprint
  ) {
    workingSoulprint = applyCmatrixOverlayLocal(workingSoulprint);
  }

  for (const fallbackAgent of fallbacks) {
    try {
      const response = await routeToFallbackAgent(
        fallbackAgent,
        req,
        error,
        workingSoulprint
      );
      if (response) return response;
    } catch (fallbackError) {
      logger.error(`${fallbackAgent} fallback failed`, {
        error: fallbackError,
        path: req.nextUrl.pathname,
      });
    }
  }

  if (
    CaptainFailSafe &&
    typeof CaptainFailSafe.handleCriticalFailure === 'function'
  ) {
    return CaptainFailSafe.handleCriticalFailure(req, error);
  }

  return new NextResponse('System failure', { status: 500 });
}

// -----------------------------------------------------------------------------
// Routes to specific fallback agent
// -----------------------------------------------------------------------------

async function routeToFallbackAgent(
  agent: string,
  req: NextRequest,
  error: any,
  soulprint: any
): Promise<NextResponse | null> {
  switch (agent) {
    case 'MissTriv':
      if (MissTriv && typeof MissTriv.handleRequest === 'function') {
        return MissTriv.handleRequest(req, soulprint, error);
      }
      return null;

    case 'CaptainFailSafe':
      if (
        CaptainFailSafe &&
        typeof CaptainFailSafe.handleFailure === 'function'
      ) {
        return CaptainFailSafe.handleFailure(req, error, soulprint);
      }
      return null;

    case 'ScribeNet':
      return handleScribeNetFallback(req);

    case 'DreamLoop':
      return handleDreamLoopFallback(req);

    case 'Oracle-mod':
      return handleOracleModFallback(req, soulprint);

    default:
      logger.error(`Unknown fallback agent: ${agent}`);
      throw new Error(`UNKNOWN_FALLBACK_AGENT: ${agent}`);
  }
}

// -----------------------------------------------------------------------------
// Handles cognitive overload situations
// -----------------------------------------------------------------------------

function handleCognitiveOverload(req: NextRequest): NextResponse {
  const simplifiedUrl = new URL(req.nextUrl);
  simplifiedUrl.searchParams.set('simplified', 'true');

  const response = NextResponse.redirect(simplifiedUrl);
  response.cookies.set('cognitive_mode', 'simplified', {
    maxAge: 60 * 15,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });

  if (Heal && typeof Heal.notifyCognitiveEvent === 'function') {
    try {
      Heal.notifyCognitiveEvent(
        'high_load',
        COGNITIVE_LOAD_THRESHOLD,
        req.url
      );
    } catch (err) {
      logger.warn('Heal.notifyCognitiveEvent failed', { error: err });
    }
  }

  return response;
}

// -----------------------------------------------------------------------------
// Handles emotional distress situations
// -----------------------------------------------------------------------------

function handleEmotionalDistress(
  req: NextRequest,
  soulprint: any
): NextResponse {
  const stabilizedSoulprint = applyCmatrixOverlayLocal(soulprint);

  let recoveryToken: string | null = null;
  if (DogsBodI && typeof DogsBodI.generateRecoveryToken === 'function') {
    try {
      recoveryToken = DogsBodI.generateRecoveryToken(stabilizedSoulprint);
    } catch (err) {
      logger.warn('DogsBodI.generateRecoveryToken failed', { error: err });
    }
  }

  if (!recoveryToken) {
    recoveryToken = `RECOVERY:${Date.now()}`;
  }

  const calmingUrl = new URL('/calming-center', req.nextUrl.origin);
  calmingUrl.searchParams.set('recovery_token', recoveryToken);
  calmingUrl.searchParams.set('redirect', req.nextUrl.pathname);

  const response = NextResponse.redirect(calmingUrl);
  response.cookies.set('recovery_token', recoveryToken, {
    maxAge: 60 * 10,
    httpOnly: true,
    secure: true,
    sameSite: 'lax',
  });

  if (Heal && typeof Heal.notifyEmotionalDistress === 'function') {
    try {
      Heal.notifyEmotionalDistress(stabilizedSoulprint, req.url);
    } catch (err) {
      logger.warn('Heal.notifyEmotionalDistress failed', { error: err });
    }
  }

  return response;
}

// -----------------------------------------------------------------------------
// Fallback Implementations
// -----------------------------------------------------------------------------

function handleScribeNetFallback(req: NextRequest): NextResponse {
  // neurodiverseTime: resonance-aware retry delay (best-effort signature)
  let retryDelayMs = 15000;
  try {
    retryDelayMs = neurodiverseTime(0.5, 5000, 30000, { bias: 'calm' });
  } catch {
    // fall back to default
  }

  const retryAt = new Date(Date.now() + retryDelayMs).toISOString();

  return new NextResponse(
    JSON.stringify({
      message: "We're optimizing your experience. Please try again shortly.",
      fallback: 'ScribeNet',
      action: 'retry',
      retry_time: retryAt,
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

function handleDreamLoopFallback(_req: NextRequest): NextResponse {
  return new NextResponse(
    JSON.stringify({
      message:
        'Our trip planning is temporarily simplified. Basic functions available.',
      fallback: 'DreamLoop',
      simplified: true,
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

function handleOracleModFallback(
  _req: NextRequest,
  soulprint: any
): NextResponse {
  const vector: ResonanceVector =
    soulprint?.resonanceVector || [0, 0, 0];

  let stabilized: ResonanceVector = vector;

  if (Oracle && typeof Oracle.stabilizeResonance === 'function') {
    try {
      stabilized = Oracle.stabilizeResonance(vector);
    } catch (err) {
      logger.warn('Oracle.stabilizeResonance failed', { error: err });
    }
  }

  return new NextResponse(
    JSON.stringify({
      message: 'System resonance stabilized. Please continue.',
      fallback: 'Oracle-mod',
      resonance: stabilized,
    }),
    {
      status: 200,
      headers: {
        'Content-Type': 'application/json',
        'X-Resonance-Stabilized': 'true',
      },
    }
  );
}

// -----------------------------------------------------------------------------
// Utility Functions
// -----------------------------------------------------------------------------

function detectAgent(req: NextRequest): string {
  const path = req.nextUrl.pathname;

  if (path.includes('/ch@')) return 'Ch@';
  if (path.includes('/mstrav-elle')) return 'MsTravElle';
  if (path.includes('/oracle')) return 'Oracle';

  const agentHeader = req.headers.get('X-Agent');
  return agentHeader || 'default';
}

function classifyError(error: any): number {
  const msg = String(error?.message ?? '');

  if (msg.includes('timeout')) return ERROR_CLASSIFICATION.TIMEOUT;
  if (msg.includes('ECONNREFUSED')) return ERROR_CLASSIFICATION.UNRESPONSIVE;
  if (msg.includes('emotional')) return ERROR_CLASSIFICATION.EMOTIONAL_DISTRESS;
  if (msg.includes('cognitive')) return ERROR_CLASSIFICATION.COGNITIVE_OVERLOAD;

  return ERROR_CLASSIFICATION.CRITICAL;
}

// -----------------------------------------------------------------------------
// Middleware wrappers
// -----------------------------------------------------------------------------

export function withFallbackWrapper(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options?: {
    emotionalAwareness?: boolean;
    cognitiveSensitivity?: boolean;
  }
) {
  return async (req: NextRequest) => {
    return withFallbacks(req, handler, options);
  };
}

export function withSimplifiedFallbacks(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    return withFallbacks(req, handler, {
      emotionalAwareness: false,
      cognitiveSensitivity: true,
    });
  };
}

// -----------------------------------------------------------------------------
// Test Utilities
// -----------------------------------------------------------------------------

export const TestFallbackTools = {
  mockSoulprint: (entropy = 0.5, cognitiveLoad = 0.3) => ({
    resonanceVector: [0.1, 0.2, 0.3] as ResonanceVector,
    emotionalHistory: [
      {
        state: {
          valence: 0.4,
          arousal: 0.3,
          dominance: 0.2,
          cognitiveLoad,
          emotionalEntropy: entropy,
        },
        resonance: {},
        timestamp: new Date(),
      },
    ],
  }),

  simulateAgentFailure: (_agent: string) => {
    // In tests, this could inject failure state into mocks
  },

  createTimeoutError: () => new Error('Request timeout'),
  createEmotionalDistressError: () =>
    new Error('Emotional entropy threshold exceeded'),
  createCognitiveOverloadError: () =>
    new Error('Cognitive load threshold exceeded'),

  createAgentRequest: (agent: string) => {
    const req = new NextRequest(`https://example.com/api/${agent}`);
    req.headers.set('X-Agent', agent);
    return req;
  },
};
