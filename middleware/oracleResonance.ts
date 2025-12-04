// middleware/oracleResonance.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { clamp } from '@/utils/math';

// Local structural types – decoupled from value exports in '@/types/emotional'
export type ResonanceVector = [number, number, number, number, number];

export type EmotionalState = {
  id: string;
  timestamp: number;
  dimensions: {
    calmness: number;
    anxiety: number;
    overwhelm: number;
    excitement: number;
    fatigue: number;
  };
  resonanceVector: ResonanceVector;
  stability: number;
  metadata: {
    profileType?: string;
    neurodiversityFactor?: number;
    source?: string;
    requestCount?: number;
    lastCues?: any;
    vectorChange?: number;
    processingChain?: string[];
    [key: string]: any;
  };
};

// Oracle Resonance Configuration
const ORACLE_CONFIG = {
  // Emotional resonance thresholds
  COGNITIVE_LOAD_WARNING: parseFloat(
    process.env.COGNITIVE_LOAD_WARNING || '0.7'
  ),
  COGNITIVE_LOAD_CRITICAL: parseFloat(
    process.env.COGNITIVE_LOAD_CRITICAL || '0.9'
  ),

  // Resonance update frequency (ms)
  UPDATE_FREQUENCY: parseInt(
    process.env.ORACLE_UPDATE_FREQUENCY || '900000',
    10
  ),

  // Maximum emotional drift per request
  MAX_EMOTIONAL_DRIFT: 0.1,

  // Session timeout (30 minutes)
  SESSION_TIMEOUT: 30 * 60 * 1000,
} as const;

// Emotional resonance cache (in-memory for edge runtime)
const resonanceCache = new Map<
  string,
  {
    state: EmotionalState;
    lastUpdated: number;
    sessionStart: number;
    requestCount: number;
  }
>();

// Base emotional profiles for different user types
const BASE_RESONANCE_PROFILES: Record<string, ResonanceVector> = {
  neurotypical: [0.6, 0.3, 0.2, 0.7, 0.4],
  adhd: [0.3, 0.8, 0.7, 0.9, 0.2],
  autistic: [0.8, 0.6, 0.9, 0.3, 0.7],
  fatigued: [0.4, 0.5, 0.3, 0.2, 0.8],
  overwhelmed: [0.2, 0.8, 0.9, 0.7, 0.1],
};

/**
 * Oracle Resonance Middleware
 *
 * Analyzes emotional state, applies resonance stabilization,
 * and protects users from cognitive overload
 */
export function oracleResonanceMiddleware(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Get or create soulprint ID
    const soulprintId = getSoulprintId(request);

    // Get current resonance state
    const resonanceState = getResonanceState(soulprintId, request);

    // Analyze request for emotional cues
    const emotionalCues = analyzeEmotionalCues(request, resonanceState);

    // Update resonance state based on cues
    const updatedState = updateResonanceState(resonanceState, emotionalCues);

    // Check for cognitive overload
    const cognitiveLoad = calculateCognitiveLoad(updatedState, request);

    // Apply Cmatrix overlay if needed
    const shouldApplyCmatrix = checkCmatrixActivation(
      updatedState,
      cognitiveLoad
    );

    // Create response with resonance headers
    const response = NextResponse.next();

    // Add resonance headers to response
    addResonanceHeaders(response, {
      soulprintId,
      state: updatedState,
      cognitiveLoad,
      shouldApplyCmatrix,
      processingTime: Date.now() - startTime,
    });

    // Store updated state
    storeResonanceState(soulprintId, updatedState);

    // Apply emergency interventions if critical
    if (cognitiveLoad >= ORACLE_CONFIG.COGNITIVE_LOAD_CRITICAL) {
      return applyEmergencyIntervention(request, response, updatedState);
    }

    // Apply resonance modifications to response
    return applyResonanceModifications(request, response, updatedState);
  } catch (error) {
    // Fallback to Miss Triv on resonance system failure
    console.error('[Oracle] Resonance system failure:', error);
    return handleResonanceFailure(request, error);
  }
}

/**
 * Get or create unique soulprint identifier
 */
function getSoulprintId(request: NextRequest): string {
  // Check for existing soulprint cookie
  const existingSoulprint = request.cookies.get('soulprint-id');
  if (existingSoulprint?.value) {
    return existingSoulprint.value;
  }

  // Check for resonance header from client
  const resonanceHeader = request.headers.get('x-resonance-soulprint');
  if (resonanceHeader) {
    return resonanceHeader;
  }

  // Generate new soulprint ID
  const newSoulprintId = `soulprint-${uuidv4()}`;

  return newSoulprintId;
}

/**
 * Get current resonance state for user
 */
function getResonanceState(
  soulprintId: string,
  request: NextRequest
): EmotionalState {
  const cached = resonanceCache.get(soulprintId);
  const now = Date.now();

  // Return cached state if recent
  if (cached && now - cached.lastUpdated < ORACLE_CONFIG.UPDATE_FREQUENCY) {
    return cached.state;
  }

  // Detect user profile from request clues
  const userProfile = detectUserProfile(request);
  const baseVector =
    BASE_RESONANCE_PROFILES[userProfile] ||
    BASE_RESONANCE_PROFILES.neurotypical;

  // Create initial emotional state
  const initialState: EmotionalState = {
    id: uuidv4(),
    timestamp: now,
    dimensions: {
      calmness: baseVector[0],
      anxiety: baseVector[1],
      overwhelm: baseVector[2],
      excitement: baseVector[3],
      fatigue: baseVector[4],
    },
    resonanceVector: [...baseVector] as ResonanceVector,
    stability: 0.8,
    metadata: {
      profileType: userProfile,
      neurodiversityFactor: 0.5,
      source: 'oracle-middleware',
      requestCount: 1,
    },
  };

  // Store initial state
  resonanceCache.set(soulprintId, {
    state: initialState,
    lastUpdated: now,
    sessionStart: now,
    requestCount: 1,
  });

  return initialState;
}

/**
 * Detect user profile from request clues
 */
function detectUserProfile(request: NextRequest): string {
  const userAgent = request.headers.get('user-agent') || '';
  const acceptHeader = request.headers.get('accept') || '';
  const pathname = request.nextUrl.pathname;

  // Check for neurodiverse indicators
  const isVoiceRequest =
    acceptHeader.includes('audio') || pathname.includes('/voice');
  const isAccessibilityRequest =
    userAgent.includes('Reader') || pathname.includes('/accessibility');
  const hasReducedMotion =
    request.headers.get('prefers-reduced-motion') === 'reduce';

  // Profile detection logic
  if (isVoiceRequest && hasReducedMotion) {
    return 'autistic';
  } else if (isVoiceRequest && !hasReducedMotion) {
    return 'adhd';
  } else if (isAccessibilityRequest) {
    return 'fatigued';
  } else if (pathname.includes('/emergency') || pathname.includes('/help')) {
    return 'overwhelmed';
  }

  return 'neurotypical';
}

/**
 * Analyze request for emotional cues
 */
function analyzeEmotionalCues(
  request: NextRequest,
  _currentState: EmotionalState
) {
  const cues = {
    urgency: 0,
    complexity: 0,
    frustration: 0,
    engagement: 0,
    confusion: 0,
  };

  const pathname = request.nextUrl.pathname;
  const method = request.method;
  const headers = request.headers;

  // Analyze URL path for emotional cues
  if (pathname.includes('/emergency') || pathname.includes('/help')) {
    cues.urgency += 0.8;
    cues.frustration += 0.6;
  }

  if (pathname.includes('/complex') || pathname.includes('/search')) {
    cues.complexity += 0.7;
    cues.confusion += 0.4;
  }

  if (pathname.includes('/voice') || pathname.includes('/speak')) {
    cues.engagement += 0.6;
  }

  // Analyze request method
  if (method === 'POST' || method === 'PUT') {
    cues.urgency += 0.3;
  }

  // Analyze headers for stress indicators
  const acceptHeader = headers.get('accept') || '';
  if (acceptHeader.includes('audio')) {
    cues.engagement += 0.4;
  }

  const cacheControl = headers.get('cache-control');
  if (cacheControl?.includes('no-cache')) {
    cues.urgency += 0.2;
  }

  // Check for rapid successive requests (frustration indicator)
  const cacheEntry = resonanceCache.get(getSoulprintId(request));
  if (cacheEntry && cacheEntry.requestCount > 10) {
    cues.frustration += 0.3;
  }

  return cues;
}

/**
 * Update resonance state based on emotional cues
 */
function updateResonanceState(
  currentState: EmotionalState,
  cues: ReturnType<typeof analyzeEmotionalCues>
): EmotionalState {
  const now = Date.now();
  const stability = currentState.stability;

  // Calculate emotional drift
  const driftIntensity = (1 - stability) * ORACLE_CONFIG.MAX_EMOTIONAL_DRIFT;

  // Apply cue-based adjustments
  const newVector = currentState.resonanceVector.map(
    (val: number, index: number) => {
      let adjustment = 0;

      switch (index) {
        case 0: // calmness
          adjustment = -cues.urgency * 0.3 - cues.frustration * 0.4;
          break;
        case 1: // anxiety
          adjustment = cues.urgency * 0.5 + cues.complexity * 0.3;
          break;
        case 2: // overwhelm
          adjustment = cues.complexity * 0.6 + cues.confusion * 0.5;
          break;
        case 3: // excitement
          adjustment = cues.engagement * 0.4 - cues.frustration * 0.3;
          break;
        case 4: // fatigue
          adjustment = cues.frustration * 0.2 + cues.complexity * 0.1;
          break;
      }

      // Apply stability damping
      adjustment *= 1 - stability;

      // Add random drift
      const drift = (Math.random() * 2 - 1) * driftIntensity;

      return clamp(val + adjustment + drift, 0, 1);
    }
  ) as ResonanceVector;

  // Update stability based on recent changes
  const vectorChange = calculateVectorChange(
    currentState.resonanceVector,
    newVector
  );
  const newStability = clamp(stability - vectorChange * 0.1, 0.1, 0.95);

  return {
    ...currentState,
    id: uuidv4(),
    timestamp: now,
    dimensions: {
      calmness: newVector[0],
      anxiety: newVector[1],
      overwhelm: newVector[2],
      excitement: newVector[3],
      fatigue: newVector[4],
    },
    resonanceVector: newVector,
    stability: newStability,
    metadata: {
      ...currentState.metadata,
      lastCues: cues,
      vectorChange,
      processingChain: [
        ...(currentState.metadata.processingChain || []),
        'oracle-middleware',
      ],
    },
  };
}

/**
 * Calculate cognitive load based on state and request
 */
function calculateCognitiveLoad(
  state: EmotionalState,
  request: NextRequest
): number {
  const { dimensions } = state;
  const pathname = request.nextUrl.pathname;

  // Base cognitive load from emotional state
  let load = dimensions.overwhelm * 0.4 + dimensions.anxiety * 0.3;

  // Adjust based on request complexity
  if (pathname.includes('/search') || pathname.includes('/complex')) {
    load += 0.3;
  }

  if (pathname.includes('/booking') || pathname.includes('/checkout')) {
    load += 0.4;
  }

  if (request.method === 'POST' || request.method === 'PUT') {
    load += 0.2;
  }

  // Check for rapid successive requests
  const soulprintId = getSoulprintId(request);
  const cacheEntry = resonanceCache.get(soulprintId);
  if (cacheEntry && cacheEntry.requestCount > 5) {
    load += 0.1;
  }

  return clamp(load, 0, 1);
}

/**
 * Check if Cmatrix overlay should be activated
 */
function checkCmatrixActivation(
  state: EmotionalState,
  cognitiveLoad: number
): boolean {
  const { dimensions, stability } = state;

  // Activate Cmatrix for emotional entropy
  if (dimensions.overwhelm > 0.8 || dimensions.anxiety > 0.8) {
    return true;
  }

  // Activate for cognitive overload
  if (cognitiveLoad >= ORACLE_CONFIG.COGNITIVE_LOAD_CRITICAL) {
    return true;
  }

  // Activate for low stability (emotional volatility)
  if (stability < 0.3) {
    return true;
  }

  return false;
}

/**
 * Add resonance headers to response
 */
function addResonanceHeaders(
  response: NextResponse,
  data: {
    soulprintId: string;
    state: EmotionalState;
    cognitiveLoad: number;
    shouldApplyCmatrix: boolean;
    processingTime: number;
  }
) {
  const {
    soulprintId,
    state,
    cognitiveLoad,
    shouldApplyCmatrix,
    processingTime,
  } = data;

  // Set soulprint cookie
  response.cookies.set('soulprint-id', soulprintId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ORACLE_CONFIG.SESSION_TIMEOUT / 1000,
    path: '/',
  });

  // Add resonance headers
  response.headers.set(
    'x-oracle-resonance',
    JSON.stringify({
      soulprintId,
      stability: state.stability,
      cognitiveLoad,
      cmatrixActive: shouldApplyCmatrix,
      processingTime,
    })
  );

  response.headers.set(
    'x-resonance-stability',
    state.stability.toString()
  );
  response.headers.set('x-cognitive-load', cognitiveLoad.toString());
  response.headers.set('x-cmatrix-active', shouldApplyCmatrix.toString());

  // Add emotional state headers for client-side adaptation
  response.headers.set(
    'x-emotional-calmness',
    state.dimensions.calmness.toString()
  );
  response.headers.set(
    'x-emotional-anxiety',
    state.dimensions.anxiety.toString()
  );
  response.headers.set(
    'x-emotional-overwhelm',
    state.dimensions.overwhelm.toString()
  );
  response.headers.set(
    'x-emotional-excitement',
    state.dimensions.excitement.toString()
  );
  response.headers.set(
    'x-emotional-fatigue',
    state.dimensions.fatigue.toString()
  );
}

/**
 * Store updated resonance state
 */
function storeResonanceState(soulprintId: string, state: EmotionalState) {
  const existing = resonanceCache.get(soulprintId);
  const now = Date.now();

  resonanceCache.set(soulprintId, {
    state,
    lastUpdated: now,
    sessionStart: existing?.sessionStart || now,
    requestCount: (existing?.requestCount || 0) + 1,
  });

  // Clean up old entries (basic memory management)
  if (resonanceCache.size > 1000) {
    const oldestKey = Array.from(resonanceCache.entries()).sort(
      ([, a], [, b]) => a.lastUpdated - b.lastUpdated
    )[0]?.[0];
    if (oldestKey) {
      resonanceCache.delete(oldestKey);
    }
  }
}

/**
 * Apply emergency interventions for critical cognitive load
 */
function applyEmergencyIntervention(
  request: NextRequest,
  _response: NextResponse,
  state: EmotionalState
): NextResponse {
  const url = request.nextUrl.clone();

  // Redirect to calm space for overwhelmed users
  if (state.dimensions.overwhelm > 0.8) {
    url.pathname = '/calm-space';
    return NextResponse.redirect(url);
  }

  // Switch to voice-only mode for high anxiety
  if (state.dimensions.anxiety > 0.8) {
    url.pathname = '/voice/emergency';
    return NextResponse.redirect(url);
  }

  // Apply simplified interface
  url.searchParams.set('simplified', 'true');
  url.searchParams.set('cognitive-load', 'high');

  return NextResponse.rewrite(url);
}

/**
 * Apply resonance modifications to response
 */
function applyResonanceModifications(
  request: NextRequest,
  response: NextResponse,
  state: EmotionalState
): NextResponse {
  const url = request.nextUrl.clone();

  // Add resonance parameters for page adaptation
  if (state.dimensions.calmness < 0.3) {
    url.searchParams.set('resonance', 'calm-boost');
  }

  if (state.dimensions.overwhelm > 0.6) {
    url.searchParams.set('complexity', 'reduced');
  }

  if (state.stability < 0.5) {
    url.searchParams.set('stability', 'low');
  }

  // Only rewrite if parameters were added
  if (
    url.searchParams.toString() !== request.nextUrl.searchParams.toString()
  ) {
    return NextResponse.rewrite(url);
  }

  return response;
}

/**
 * Handle resonance system failure
 */
function handleResonanceFailure(
  _request: NextRequest,
  error: unknown
): NextResponse {
  console.error('[Oracle] Resonance failure, falling back to Miss Triv:', error);

  // Set failure headers
  const response = NextResponse.next();
  response.headers.set('x-oracle-status', 'fallback');
  response.headers.set('x-fallback-agent', 'miss-triv');
  response.headers.set('x-resonance-error', 'system-failure');

  return response;
}

/**
 * Calculate change between resonance vectors
 */
function calculateVectorChange(
  v1: ResonanceVector,
  v2: ResonanceVector
): number {
  return Math.sqrt(
    v1.reduce(
      (sum: number, val: number, i: number) =>
        sum + Math.pow(val - v2[i], 2),
      0
    )
  );
}

// Export middleware configuration
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!_next/static|_next/image|favicon.ico|public|api/health).*)',
  ],
};

export default oracleResonanceMiddleware;
