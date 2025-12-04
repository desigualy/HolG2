// middleware/fallbackMechanism.ts
import { NextRequest, NextResponse } from 'next/server';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import { logger } from '@/lib/utils/logger';

// --- Local structural types (decoupled from zod/value exports) ---

export type ResonanceVector = [number, number, number];

export type SoulprintState = {
  resonanceVector: ResonanceVector;
  emotionalHistory: Array<{
    state: {
      valence: number;
      arousal: number;
      dominance: number;
      cognitiveLoad: number;
      emotionalEntropy: number;
    };
    resonance?: any;
    timestamp: Date | string;
  }>;
  cognitivePatterns?: any[];
  entanglementSignature?: string;
  lastAccessed?: Date | string;
  createdAt?: Date | string;
};

// Fallback configuration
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
} as const;

const MAX_RETRIES = 2;
const TIMEOUT_DURATION = 8000; // 8 seconds
const EMOTIONAL_ENTROPY_THRESHOLD = 0.8;

/**
 * Core Fallback Mechanism Middleware
 */
export async function fallbackMechanism(
  req: NextRequest,
  next: (req: NextRequest) => Promise<NextResponse>
): Promise<NextResponse> {
  const startTime = Date.now();
  let attempt = 0;
  let lastError: unknown = null;
  let soulprint: SoulprintState | null = null;
  let resonanceVector: ResonanceVector = [0, 0, 0];

  try {
    // Retrieve soulprint from request (best-effort, tolerant to missing helpers)
    const soulprintId = req.cookies.get('soulprint')?.value;
    if (soulprintId && typeof soulprintService === 'object') {
      try {
        const loader =
          (soulprintService as any).getSoulprintState ||
          (soulprintService as any).loadSoulprint ||
          (soulprintService as any).getSoulprint;

        if (typeof loader === 'function') {
          const loaded = await loader(soulprintId);
          if (loaded) {
            soulprint = loaded as SoulprintState;
            resonanceVector = (loaded.resonanceVector ??
              [0, 0, 0]) as ResonanceVector;
          }
        }
      } catch (err) {
        logger.warn('Failed to load soulprint in fallbackMechanism', {
          error: err,
        });
      }
    }

    // Check emotional state for immediate fallback needs
    const lastState = soulprint?.emotionalHistory?.at(-1)?.state;
    if (
      lastState &&
      typeof lastState.emotionalEntropy === 'number' &&
      lastState.emotionalEntropy > EMOTIONAL_ENTROPY_THRESHOLD
    ) {
      return handleEmotionalFallback(req, soulprint);
    }

    // Main processing loop with retries
    while (attempt <= MAX_RETRIES) {
      attempt++;

      try {
        // Execute with timeout protection
        const response = await executeWithTimeout(next, req, TIMEOUT_DURATION);

        // Check for emotional distress signals (header + soulprint only)
        const distressDetected = checkForDistress(response, soulprint);
        if (distressDetected) {
          return handleEmotionalResponse(response);
        }

        return response;
      } catch (error) {
        lastError = error;
        logger.warn(`Fallback attempt ${attempt} failed`, {
          error,
          path: req.nextUrl.pathname,
        });

        // Apply resonance-aware backoff
        await applyResonanceBackoff(attempt, resonanceVector);
      }
    }

    // All attempts failed - initiate fallback chain
    return initiateFallbackChain(req, lastError, soulprint);
  } catch (criticalError) {
    logger.error('Critical fallback failure', { error: criticalError });
    return respondWithCriticalFailure(req, criticalError);
  } finally {
    // Log performance metrics
    logger.info('request_handled', {
      path: req.nextUrl.pathname,
      duration: Date.now() - startTime,
      attempts: attempt,
      success: attempt <= MAX_RETRIES,
      soulprint: !!soulprint,
    });
  }
}

/**
 * Executes next function with timeout protection
 */
async function executeWithTimeout(
  next: (req: NextRequest) => Promise<NextResponse>,
  req: NextRequest,
  timeout: number
): Promise<NextResponse> {
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('REQUEST_TIMEOUT')), timeout)
  );

  return Promise.race([next(req), timeoutPromise]);
}

/**
 * Checks responses / soulprint for emotional distress signals
 */
function checkForDistress(
  response: NextResponse,
  soulprint: SoulprintState | null
): boolean {
  // Check explicit distress header from upstream handlers
  const distressHeader = response.headers.get('X-Emotional-Distress');
  if (distressHeader === 'true') return true;

  // Check soulprint for recent distress
  const lastState = soulprint?.emotionalHistory?.at(-1)?.state;
  if (lastState && typeof lastState.valence === 'number') {
    if (lastState.valence < -0.7) return true;
  }

  return false;
}

/**
 * Handles emotional fallback scenarios
 */
function handleEmotionalFallback(
  req: NextRequest,
  soulprint: SoulprintState | null
): NextResponse {
  const entropy =
    soulprint?.emotionalHistory?.at(-1)?.state.emotionalEntropy ??
    EMOTIONAL_ENTROPY_THRESHOLD;

  logger.warn('Initiating emotional fallback', {
    path: req.nextUrl.pathname,
    entropy,
  });

  // Apply Oracle-style resonance stabilization if we actually have a soulprint
  const stabilized = soulprint ? applyCmatrixOverlay(soulprint) : null;

  // Generate recovery token for session continuity (best-effort)
  let recoveryToken: string | null = null;
  try {
    const generator = (soulprintService as any).generateRecoveryToken;
    if (typeof generator === 'function') {
      recoveryToken = generator({
        id: req.cookies.get('soulprint')?.value || '',
        state: stabilized ?? soulprint ?? undefined,
        quantumKey: '', // real key in production
      });
    } else {
      const id = req.cookies.get('soulprint')?.value || 'unknown';
      recoveryToken = `RECOVERY:${id}:${Date.now()}`;
    }
  } catch (err) {
    logger.warn('generateRecoveryToken failed in fallbackMechanism', {
      error: err,
    });
  }

  // Route to emotional safety "agent" (server-side representation of MissTriv)
  return respondWithMissTrivDistress(req, recoveryToken);
}

/**
 * Processes emotionally-charged responses by annotating headers
 */
function handleEmotionalResponse(response: NextResponse): NextResponse {
  response.headers.set('X-Emotional-State', 'distress-detected');
  response.headers.set('X-Resonance-Stabilized', 'true');
  return response;
}

/**
 * Applies resonance-aware backoff strategy
 */
async function applyResonanceBackoff(
  attempt: number,
  resonanceVector: ResonanceVector
): Promise<void> {
  const [x, y, z] = resonanceVector;
  const magnitude = Math.sqrt(x * x + y * y + z * z);
  const stabilityFactor = 1.0 - Math.min(1, Math.max(0, magnitude));

  const baseDelay = Math.min(2000, 250 * Math.pow(2, attempt));
  const jitter = Math.random() * 300;
  const delay = baseDelay * stabilityFactor + jitter;

  await new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * Initiates fallback chain
 */
async function initiateFallbackChain(
  req: NextRequest,
  error: unknown,
  soulprint: SoulprintState | null
): Promise<NextResponse> {
  const agent = detectOriginalAgent(req);
  const fallbacks =
    FALLBACK_CHAIN[agent as keyof typeof FALLBACK_CHAIN] ??
    FALLBACK_CHAIN.default;

  logger.warn('Initiating fallback chain', {
    agent,
    fallbacks,
    error: (error as any)?.message ?? String(error),
    path: req.nextUrl.pathname,
  });

  // Attempt each fallback in sequence
  for (const fallbackAgent of fallbacks) {
    try {
      const response = await routeToFallbackAgent(
        fallbackAgent,
        req,
        error,
        soulprint
      );

      if (response) return response;
    } catch (fallbackError) {
      logger.error(`${fallbackAgent} fallback failed`, {
        error: fallbackError,
        path: req.nextUrl.pathname,
      });
    }
  }

  // Final fallback to Captain Fail-Safe (server-side representation)
  return respondWithCriticalFailure(req, error);
}

/**
 * Routes request to specific fallback agent
 */
async function routeToFallbackAgent(
  agent: string,
  req: NextRequest,
  error: unknown,
  soulprint: SoulprintState | null
): Promise<NextResponse | null> {
  switch (agent) {
    case 'MissTriv':
      return respondWithMissTrivRequest(req, soulprint, error);

    case 'CaptainFailSafe':
      return respondWithFailure(req, error, soulprint);

    case 'ScribeNet':
      return handleScribeNetFallback(req, soulprint);

    case 'DreamLoop':
      return handleDreamLoopFallback(req, soulprint);

    case 'Oracle-mod':
      return handleOracleModFallback(req, soulprint);

    default:
      logger.error(`Unknown fallback agent: ${agent}`);
      return null;
  }
}

/**
 * Handles ScribeNet fallback processing
 */
async function handleScribeNetFallback(
  _req: NextRequest,
  _soulprint: SoulprintState | null
): Promise<NextResponse> {
  return new NextResponse(
    JSON.stringify({
      message: "We're experiencing high demand. Please try again shortly.",
      fallback: 'ScribeNet',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Handles DreamLoop fallback processing
 */
async function handleDreamLoopFallback(
  _req: NextRequest,
  _soulprint: SoulprintState | null
): Promise<NextResponse> {
  return new NextResponse(
    JSON.stringify({
      message:
        'Our trip planning is temporarily limited. Basic functions available.',
      fallback: 'DreamLoop',
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Handles Oracle-mod fallback processing
 */
async function handleOracleModFallback(
  _req: NextRequest,
  _soulprint: SoulprintState | null
): Promise<NextResponse> {
  return new NextResponse(
    JSON.stringify({
      message: 'System resonance stabilized. Please continue.',
      fallback: 'Oracle-mod',
    }),
    {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

/**
 * Applies Cmatrix overlay for resonance stabilization
 */
function applyCmatrixOverlay(soulprint: SoulprintState): SoulprintState {
  const lastEntry = soulprint.emotionalHistory.at(-1);
  const lastState = lastEntry?.state;

  if (!lastEntry || !lastState) return soulprint;

  const stabilizedHistory = [
    ...soulprint.emotionalHistory.slice(0, -1),
    {
      ...lastEntry,
      state: {
        ...lastState,
        emotionalEntropy: lastState.emotionalEntropy * 0.5,
      },
    },
  ];

  return {
    ...soulprint,
    resonanceVector: [
      soulprint.resonanceVector[0] * 0.7,
      soulprint.resonanceVector[1] * 0.6,
      soulprint.resonanceVector[2] * 0.8,
    ],
    emotionalHistory: stabilizedHistory,
  };
}

/**
 * Detects original agent from request
 */
function detectOriginalAgent(req: NextRequest): string {
  const path = req.nextUrl.pathname;

  if (path.startsWith('/api/ch@')) return 'Ch@';
  if (path.startsWith('/api/mstravelle')) return 'MsTravElle';
  if (path.startsWith('/api/oracle')) return 'Oracle';

  const agentHeader = req.headers.get('X-Agent');
  if (agentHeader) return agentHeader;

  return 'default';
}

// --- Server-side "agent" responders for MissTriv / CaptainFailSafe -----

function respondWithMissTrivDistress(
  _req: NextRequest,
  recoveryToken: string | null
): NextResponse {
  return new NextResponse(
    JSON.stringify({
      message:
        'We’ve detected emotional overload. We’ve paused heavy processing and kept your place.',
      agent: 'MissTriv',
      recoveryToken,
    }),
    {
      status: 423,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

function respondWithMissTrivRequest(
  req: NextRequest,
  soulprint: SoulprintState | null,
  error: unknown
): NextResponse {
  return new NextResponse(
    JSON.stringify({
      message:
        'The primary route hit turbulence. MissTriv is holding the session safely.',
      path: req.nextUrl.pathname,
      agent: 'MissTriv',
      error: (error as any)?.message ?? String(error),
      emotionalEntropy:
        soulprint?.emotionalHistory?.at(-1)?.state.emotionalEntropy ?? null,
    }),
    {
      status: 503,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

function respondWithFailure(
  req: NextRequest,
  error: unknown,
  soulprint: SoulprintState | null
): NextResponse {
  return new NextResponse(
    JSON.stringify({
      message:
        'The system could not safely complete your request. A safe fallback has been applied.',
      path: req.nextUrl.pathname,
      agent: 'CaptainFailSafe',
      error: (error as any)?.message ?? String(error),
      soulprintKnown: !!soulprint,
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

function respondWithCriticalFailure(
  req: NextRequest,
  error: unknown
): NextResponse {
  return new NextResponse(
    JSON.stringify({
      message:
        'A critical system issue occurred. We’ve stopped processing to keep everything safe.',
      path: req.nextUrl.pathname,
      agent: 'CaptainFailSafe',
      error: (error as any)?.message ?? String(error),
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    }
  );
}

// Error classification utilities =================================

export function classifyError(error: any): number {
  const msg = String(error?.message ?? error ?? '');
  if (msg.includes('timeout')) return ERROR_CLASSIFICATION.TIMEOUT;
  if (msg.includes('ECONNREFUSED')) return ERROR_CLASSIFICATION.UNRESPONSIVE;
  if (msg.includes('emotional')) return ERROR_CLASSIFICATION.EMOTIONAL_DISTRESS;
  return ERROR_CLASSIFICATION.CRITICAL;
}

export function shouldRetry(status: number): boolean {
  return (
    status === ERROR_CLASSIFICATION.TIMEOUT ||
    status === ERROR_CLASSIFICATION.UNRESPONSIVE
  );
}

// Middleware registration ========================================

export function withFallbacks(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    return fallbackMechanism(req, handler);
  };
}

// Test Utilities =================================================

export const TestFallbackTools = {
  mockSoulprint: (entropy = 0.5): SoulprintState => ({
    resonanceVector: [0.1, 0.2, 0.3],
    emotionalHistory: [
      {
        state: {
          valence: 0.4,
          arousal: 0.3,
          dominance: 0.2,
          cognitiveLoad: 0.3,
          emotionalEntropy: entropy,
        },
        resonance: {} as any,
        timestamp: new Date(),
      },
    ],
    cognitivePatterns: [],
    entanglementSignature: 'test',
    lastAccessed: new Date(),
    createdAt: new Date(),
  }),

  simulateAgentFailure: () => {
    throw new Error('Simulated agent failure');
  },

  createTimeoutRequest: () => {
    return new NextRequest('https://example.com/api/ch@', {
      headers: new Headers({ 'X-Agent': 'Ch@' }),
    });
  },
};
