// middleware/withTracking.ts
import { NextRequest, NextResponse } from 'next/server';
import * as soulprintService from '@/lib/soulprint/soulprintService';
import HealComponent from '@/agents/Heal';
import OracleComponent from '@/agents/Oracle';
import * as DogsBodIModule from '@/agents/DogsBodI';
import MissTrivComponent from '@/agents/MissTriv';
import { logger } from '@/lib/utils/logger';
import { emotionalTruncate, soulprintUUID, cognitiveLoadScore } from '@/lib/utils';
import { neurodiverseTime } from '@/utils/neurodiverseTime';

// -----------------------------------------------------------------------------
// Local structural types
// -----------------------------------------------------------------------------

type ResonanceVector = [number, number, number];

interface SoulprintEmotionalState {
  valence: number;
  arousal: number;
  dominance: number;
  cognitiveLoad: number;
  emotionalEntropy: number;
}

interface SoulprintHistoryEntry {
  state: SoulprintEmotionalState;
  resonance?: any;
  timestamp: Date | string;
}

interface TrackingSoulprintState {
  resonanceVector?: ResonanceVector;
  emotionalHistory?: SoulprintHistoryEntry[];
  cognitivePatterns?: any[];
  entanglementSignature?: string;
  lastAccessed?: Date | string;
  createdAt?: Date | string;
}

// -----------------------------------------------------------------------------
// Dynamic bindings to agents/services
// -----------------------------------------------------------------------------

const Heal: any = HealComponent as any;
const Oracle: any = OracleComponent as any;
// Support both `export const DogsBodI` and `export default`
const DogsBodI: any = (DogsBodIModule as any).DogsBodI || (DogsBodIModule as any);
const MissTriv: any = MissTrivComponent as any;

async function loadSoulprintState(id: string): Promise<TrackingSoulprintState | null> {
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
      logger.warn('withTracking.loadSoulprintState failed', { error: err, id });
    }
  }

  return null;
}

// -----------------------------------------------------------------------------
// Tracking configuration
// -----------------------------------------------------------------------------

const TRACKING_LEVELS = {
  DISABLED: 0,
  MINIMAL: 1,
  BALANCED: 2,
  DETAILED: 3,
} as const;

const EMOTIONAL_TRACKING_THRESHOLD = 0.6;
const COGNITIVE_LOAD_THRESHOLD = 0.7;
const MAX_TRACKING_RATE = 0.8; // 80% of interactions
const MIN_RESONANCE_STABILITY = 0.5;

// -----------------------------------------------------------------------------
// Emotionally Intelligent Tracking Middleware
// -----------------------------------------------------------------------------

export async function withTracking(
  req: NextRequest,
  next: (req: NextRequest) => Promise<NextResponse>,
  options: {
    trackingLevel?: 'minimal' | 'balanced' | 'detailed';
    emotionalSensitivity?: boolean;
  } = {}
): Promise<NextResponse> {
  const emotionalSensitivity = options.emotionalSensitivity ?? true;
  const requestedLevel = options.trackingLevel || 'balanced';

  try {
    const soulprintId = req.cookies.get('soulprint')?.value;
    let soulprint: TrackingSoulprintState | null = null;
    let resonanceVector: ResonanceVector = [0, 0, 0];
    let emotionalState: SoulprintEmotionalState | null = null;
    let cognitiveLoad = 0;

    if (soulprintId) {
      try {
        soulprint = await loadSoulprintState(soulprintId);
        const lastState = soulprint?.emotionalHistory?.slice(-1)[0]?.state;
        if (lastState) {
          emotionalState = lastState;
          cognitiveLoad = lastState.cognitiveLoad;
        }
        resonanceVector = soulprint?.resonanceVector || [0, 0, 0];
      } catch {
        // Soulprint unavailable - proceed with minimal tracking
      }
    }

    const trackingLevel = emotionalSensitivity
      ? calculateTrackingLevel(requestedLevel, emotionalState, cognitiveLoad)
      : TRACKING_LEVELS[
          requestedLevel.toUpperCase() as keyof typeof TRACKING_LEVELS
        ];

    const resonanceStability =
      Oracle && typeof Oracle.checkResonanceStability === 'function'
        ? Number(Oracle.checkResonanceStability(resonanceVector) || 0)
        : 1;

    const resonanceStable = resonanceStability > MIN_RESONANCE_STABILITY;
    const shouldTrack =
      trackingLevel > TRACKING_LEVELS.DISABLED && resonanceStable;

    const trackData: TrackingData = {
      timestamp: new Date(),
      path: req.nextUrl.pathname,
      method: req.method,
      trackingLevel,
      resonanceStability,
    };

    if (emotionalState && trackingLevel >= TRACKING_LEVELS.BALANCED) {
      trackData.emotionalState = emotionalState;
    }

    const response = await next(req);

    if (shouldTrack) {
      trackData.responseStatus = response.status;
      trackData.responseTime = Date.now() - trackData.timestamp.getTime();
      trackData.cognitiveLoadImpact = calculateCognitiveImpact(req, response);

      const anonymizedData = anonymizeTrackingData(trackData, resonanceVector);

      await routeTrackingData(anonymizedData, soulprint);
    }

    if (emotionalState) {
      response.headers.set(
        'X-Emotional-State',
        JSON.stringify({
          valence: emotionalState.valence,
          arousal: emotionalState.arousal,
          cognitiveLoad,
        })
      );
    }

    return response;
  } catch (error: any) {
    logger.error('Tracking middleware failed', { error });
    return next(req);
  }
}

// -----------------------------------------------------------------------------
// Determines safe tracking level based on emotional state
// -----------------------------------------------------------------------------

function calculateTrackingLevel(
  requested: string,
  emotionalState: SoulprintEmotionalState | null,
  cognitiveLoad: number
): number {
  if (!emotionalState) return TRACKING_LEVELS.BALANCED;

  if (cognitiveLoad > COGNITIVE_LOAD_THRESHOLD) {
    return TRACKING_LEVELS.MINIMAL;
  }

  if (emotionalState.valence < -0.5 || emotionalState.arousal > 0.7) {
    return requested === 'detailed'
      ? TRACKING_LEVELS.BALANCED
      : TRACKING_LEVELS.MINIMAL;
  }

  return TRACKING_LEVELS[
    requested.toUpperCase() as keyof typeof TRACKING_LEVELS
  ];
}

// -----------------------------------------------------------------------------
// Calculates cognitive impact of request/response
// -----------------------------------------------------------------------------

function calculateCognitiveImpact(
  req: NextRequest,
  res: NextResponse
): number {
  try {
    let requestLoad = 0;
    const requestSize = req.headers.get('content-length') || '0';
    requestLoad = Math.min(1, parseInt(requestSize, 10) / 10000);

    let responseLoad = 0;
    if ((res as any).body) {
      try {
        const responseText = (res as any).body.toString();
        responseLoad = cognitiveLoadScore(responseText);
      } catch {
        // ignore body issues
      }
    }

    return requestLoad * 0.4 + responseLoad * 0.6;
  } catch {
    return 0;
  }
}

// -----------------------------------------------------------------------------
// Anonymizes tracking data using resonance-based hashing
// -----------------------------------------------------------------------------

function anonymizeTrackingData(
  data: TrackingData,
  resonanceVector: ResonanceVector
): AnonymizedTrackingData {
  const resonanceSalt = resonanceVector.join(':');

  const pathParts = data.path.split('/');
  const anonymizedPath = pathParts
    .map(part =>
      part.length > 3
        ? `${part[0]}${part[1]}${'*'.repeat(part.length - 2)}`
        : part
    )
    .join('/');

  let anonymizedEmotion:
    | {
        valence: number;
        arousal: number;
        cognitiveLoad: number;
      }
    | undefined;

  if (data.emotionalState) {
    anonymizedEmotion = {
      valence: Math.round(data.emotionalState.valence * 10) / 10,
      arousal: Math.round(data.emotionalState.arousal * 10) / 10,
      cognitiveLoad: Math.round(data.emotionalState.cognitiveLoad * 10) / 10,
    };
  }

  const sessionFingerprint = soulprintUUID(
    `${data.timestamp.getTime()}:${anonymizedPath}:${resonanceSalt}`,
    'tracking'
  );

  return {
    ...data,
    path: anonymizedPath,
    emotionalState: anonymizedEmotion,
    sessionFingerprint,
    resonanceVector: data.resonanceStability > 0.7 ? null : resonanceVector,
  };
}

// -----------------------------------------------------------------------------
// Routes tracking data to appropriate agents
// -----------------------------------------------------------------------------

async function routeTrackingData(
  data: AnonymizedTrackingData,
  soulprint: TrackingSoulprintState | null
): Promise<void> {
  try {
    if (
      DogsBodI &&
      typeof DogsBodI.trackPerformance === 'function' &&
      data.responseTime !== undefined
    ) {
      DogsBodI.trackPerformance({
        path: data.path,
        method: data.method,
        status: data.responseStatus,
        duration: data.responseTime,
        cognitiveImpact: data.cognitiveLoadImpact || 0,
      });
    }

    if (
      Heal &&
      typeof Heal.trackEmotionalResponse === 'function' &&
      data.emotionalState &&
      soulprint
    ) {
      Heal.trackEmotionalResponse({
        sessionFingerprint: data.sessionFingerprint,
        path: data.path,
        resonanceStability: data.resonanceStability,
        emotionalState: data.emotionalState,
        cognitiveImpact: data.cognitiveLoadImpact || 0,
      });
    }

    if (
      Oracle &&
      typeof Oracle.recordResonanceSample === 'function' &&
      data.resonanceVector
    ) {
      Oracle.recordResonanceSample({
        sessionFingerprint: data.sessionFingerprint,
        vector: data.resonanceVector,
        stability: data.resonanceStability,
      });
    }
  } catch (error: any) {
    if (MissTriv && typeof MissTriv.logEvent === 'function') {
      try {
        MissTriv.logEvent('tracking_fallback', {
          path: data.path,
          error: String(error?.message ?? error),
        });
      } catch {
        // swallow
      }
    }

    logger.warn('Tracking delivery failed, using fallback', { error });
  }
}

// -----------------------------------------------------------------------------
// Tracking Middleware Wrappers
// -----------------------------------------------------------------------------

export function withTrackingWrapper(
  handler: (req: NextRequest) => Promise<NextResponse>,
  options?: {
    trackingLevel?: 'minimal' | 'balanced' | 'detailed';
    emotionalSensitivity?: boolean;
  }
) {
  return async (req: NextRequest) => {
    return withTracking(req, handler, options);
  };
}

export function withMinimalTracking(
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest) => {
    return withTracking(req, handler, {
      trackingLevel: 'minimal',
      emotionalSensitivity: true,
    });
  };
}

// -----------------------------------------------------------------------------
// Type Definitions
// -----------------------------------------------------------------------------

interface TrackingData {
  timestamp: Date;
  path: string;
  method: string;
  trackingLevel: number;
  resonanceStability: number;
  emotionalState?: SoulprintEmotionalState | null;
  responseStatus?: number;
  responseTime?: number;
  cognitiveLoadImpact?: number;
}

interface AnonymizedTrackingData
  extends Omit<TrackingData, 'emotionalState'> {
  sessionFingerprint: string;
  emotionalState?: {
    valence: number;
    arousal: number;
    cognitiveLoad: number;
  };
  resonanceVector?: ResonanceVector | null;
}

// -----------------------------------------------------------------------------
// Test Utilities
// -----------------------------------------------------------------------------

export const TestTrackingTools = {
  mockTrackingData: (): TrackingData => ({
    timestamp: new Date(),
    path: '/api/test',
    method: 'GET',
    trackingLevel: TRACKING_LEVELS.BALANCED,
    resonanceStability: 0.8,
  }),

  mockSoulprint: (): TrackingSoulprintState => ({
    resonanceVector: [0.1, 0.2, 0.3],
    emotionalHistory: [
      {
        state: {
          valence: 0.4,
          arousal: 0.3,
          dominance: 0.2,
          cognitiveLoad: 0.3,
          emotionalEntropy: 0.1,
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

  createEmotionalRequest: (
    valence: number,
    arousal: number
  ): NextRequest => {
    const req = new NextRequest('https://example.com/api/test');
    req.headers.set(
      'X-Emotional-State',
      JSON.stringify({
        valence,
        arousal,
        cognitiveLoad: 0.4,
      })
    );
    return req;
  },

  createHighLoadRequest: (): NextRequest => {
    const req = new NextRequest('https://example.com/api/test');
    req.headers.set('X-Cognitive-Load', '0.85');
    return req;
  },
};
