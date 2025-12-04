// app/api/bookings/[bookingId]/route.ts
//
// Soulprint-aware Booking API route
//
// This file intentionally bundles the soulprint service logic and the
// bookings route handler together so that Next.js treats it as a valid
// App Router API module. Only the API-specific exports (`runtime`, `GET`)
// are exported; all soulprint helpers remain internal and are NOT exported
// to avoid polluting the route type surface.
//

import type {
  Soulprint as SoulprintModel,
  ResonanceSnapshot as ResonanceSnapshotModel,
  DriftDetectionParams as DriftDetectionParamsModel,
} from '@/types/soulprint';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { generateSoulprintId } from '@/utils/soulprintId';
import { getBookingDetails } from '@/lib/bookings';

// ---------------------------------------------------------------------------
// Route config
// ---------------------------------------------------------------------------

export const runtime = 'edge';

// ---------------------------------------------------------------------------
// Constants & environment guards
// ---------------------------------------------------------------------------

const SOULPRINT_STORAGE_KEY = 'holidaygo-soulprint-v1';

const isBrowser = (): boolean =>
  typeof window !== 'undefined' && typeof localStorage !== 'undefined';

// ---------------------------------------------------------------------------
// Soulprint core helpers (INTERNAL ONLY – no `export` here)
// ---------------------------------------------------------------------------

/**
 * Initializes or retrieves the user's soulprint.
 *
 * On the client:
 *   - Attempts to load from localStorage.
 *   - If missing or invalid, creates a new baseline soulprint and persists it.
 *
 * On the server/edge:
 *   - Returns a fresh in-memory soulprint instance (no persistence here).
 */
async function initializeSoulprintInternal(): Promise<SoulprintModel> {
  if (isBrowser()) {
    try {
      const stored = localStorage.getItem(SOULPRINT_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored) as SoulprintModel;
      }
    } catch (error) {
      console.error('Failed to load stored soulprint', error);
    }
  }

  const freshSoulprint: SoulprintModel = {
    id: generateSoulprintId(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    snapshots: [],
    resonancePatterns: {},
    stability: 1,
    driftScore: 0,
  } as any;

  if (isBrowser()) {
    try {
      localStorage.setItem(SOULPRINT_STORAGE_KEY, JSON.stringify(freshSoulprint));
    } catch (error) {
      console.error('Failed to persist fresh soulprint', error);
    }
  }

  return freshSoulprint;
}

/**
 * Captures a new resonance snapshot and updates the soulprint.
 *
 * - Appends the new snapshot.
 * - Keeps only the last 100 snapshots.
 * - Increments pattern counts per emotional state.
 * - Updates stability from snapshot when provided.
 */
async function captureResonanceSnapshotInternal(
  soulprint: SoulprintModel,
  snapshot: ResonanceSnapshotModel
): Promise<SoulprintModel> {
  const patterns =
    ((soulprint as any).resonancePatterns as Record<string, number>) || {};

  const stateKey = (snapshot as any).emotionalState ?? 'unknown';
  const currentCount = patterns[stateKey] || 0;

  const updated: SoulprintModel = {
    ...(soulprint as any),
    snapshots: ([...(soulprint as any).snapshots, snapshot] as any[]).slice(-100),
    resonancePatterns: {
      ...patterns,
      [stateKey]: currentCount + 1,
    },
    stability: (snapshot as any).stability ?? (soulprint as any).stability ?? 1,
    updatedAt: new Date().toISOString(),
  };

  if (isBrowser()) {
    try {
      localStorage.setItem(SOULPRINT_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to persist snapshot-updated soulprint', error);
    }
  }

  return updated;
}

/**
 * Detects drift between the baseline soulprint and the current state.
 *
 * - Compares emotional state and cognitive load.
 * - Uses a lightweight heuristic over resonancePatterns.
 * - Produces a drift score between 0 and 1 (higher = more drift).
 */
async function detectSoulprintDriftInternal(
  soulprint: SoulprintModel,
  currentState: DriftDetectionParamsModel
): Promise<{ driftScore: number; details: Record<string, unknown> }> {
  const sp: any = soulprint ?? {};
  const current: any = currentState ?? {};

  const patterns: Record<string, number> = (sp.resonancePatterns as any) || {};
  const patternValues = Object.values(patterns) as number[];

  const totalPatterns = patternValues.reduce((sum, count) => sum + count, 0);
  const mean =
    patternValues.length > 0 ? totalPatterns / patternValues.length : 0;

  const variance =
    patternValues.length > 0
      ? patternValues.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) /
        patternValues.length
      : 0;

  const normalizedVariance =
    variance > 0 ? Math.min(1, variance / (totalPatterns || 1)) : 0;

  const emotionalState = current.emotionalState ?? 'unknown';
  const baseline = sp.baselineEmotionalState ?? 'unknown';

  const resonanceDeviation = emotionalState === baseline ? 0 : 0.5;

  const cognitiveLoad =
    typeof current.cognitiveLoad === 'number' ? current.cognitiveLoad : 0;

  const cognitiveImpact = cognitiveLoad > 70 ? 0.2 : 0;

  const stability = typeof sp.stability === 'number' ? sp.stability : 1;

  const score = Math.min(
    1,
    normalizedVariance * 0.4 +
      resonanceDeviation * 0.3 +
      (1 - stability) * 0.2 +
      cognitiveImpact * 0.1
  );

  return {
    driftScore: score,
    details: {
      normalizedVariance,
      resonanceDeviation,
      cognitiveLoad,
      stability,
    },
  };
}

/**
 * Attempts to "recover" a soulprint after drift.
 *
 * - Blends in the current snapshot as a potential new baseline.
 * - Adjusts stability slightly depending on drift score.
 */
async function recoverSoulprintInternal(
  soulprint: SoulprintModel,
  latestSnapshot: ResonanceSnapshotModel
): Promise<SoulprintModel> {
  const sp: any = soulprint ?? {};
  const snapshot: any = latestSnapshot ?? {};

  const baselineState =
    snapshot.emotionalState ?? sp.baselineEmotionalState ?? 'unknown';

  const driftInfo = await detectSoulprintDriftInternal(sp, {
    emotionalState: snapshot.emotionalState,
    cognitiveLoad: snapshot.cognitiveLoad,
  } as any);

  const currentStability = typeof sp.stability === 'number' ? sp.stability : 1;
  const adjustedStability =
    driftInfo.driftScore < 0.3
      ? Math.min(1, currentStability + 0.05)
      : Math.max(0, currentStability - 0.05);

  const updated: SoulprintModel = {
    ...sp,
    baselineEmotionalState: baselineState,
    stability: adjustedStability,
    driftScore: driftInfo.driftScore,
    updatedAt: new Date().toISOString(),
  };

  if (isBrowser()) {
    try {
      localStorage.setItem(SOULPRINT_STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Failed to persist recovered soulprint', error);
    }
  }

  return updated;
}

/**
 * Persists the soulprint explicitly.
 *
 * On the client, writes it to localStorage.
 * On the server/edge, this is a no-op (persistence should be handled elsewhere).
 */
async function persistSoulprintInternal(soulprint: SoulprintModel): Promise<void> {
  if (!isBrowser()) {
    return;
  }

  try {
    localStorage.setItem(SOULPRINT_STORAGE_KEY, JSON.stringify(soulprint));
  } catch (error) {
    console.error('Failed to persist soulprint', error);
  }
}

/**
 * Verifies soulprint linkage on an incoming request.
 *
 * Very lightweight:
 *  - Reads Soulprint-Id header or soulprint_id cookie.
 *  - Reads session cookie.
 *  - Runs deterministic pseudo-signature and expiry checks.
 */
async function verifySoulprintInternal(request: NextRequest): Promise<boolean> {
  try {
    const soulprintId =
      request.headers.get('Soulprint-Id') ??
      request.cookies.get('soulprint_id')?.value ??
      null;

    if (!soulprintId) return false;

    const sessionToken = request.cookies.get('session')?.value;
    if (!sessionToken) return false;

    const isValid = await verifyTokenSignature(sessionToken, soulprintId);
    const isExpired = checkTokenExpiration(sessionToken);

    return isValid && !isExpired;
  } catch (error) {
    console.error('Soulprint verification failed:', error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Token helpers (still internal, not exported)
// ---------------------------------------------------------------------------

const verifyTokenSignature = async (
  token: string,
  soulprintId: string
): Promise<boolean> => {
  // In production, implement proper JWT/HMAC signature checking here.
  // For now, we just assert both values exist – deterministic, non-random.
  return Boolean(token && soulprintId);
};

const checkTokenExpiration = (token: string): boolean => {
  // In production, decode token and inspect exp/iat.
  // Current implementation treats all tokens as non-expired.
  void token;
  return false;
};

// ---------------------------------------------------------------------------
// Booking route handler
// ---------------------------------------------------------------------------

interface RouteParams {
  params: {
    bookingId: string;
  };
}

/**
 * GET /api/bookings/[bookingId]
 *
 * - Verifies the caller's soulprint.
 * - Loads booking details from lib/bookings.
 * - Returns both booking and soulprint verification state.
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
) {
  const bookingId = params?.bookingId;

  if (!bookingId || typeof bookingId !== 'string') {
    return NextResponse.json(
      {
        ok: false,
        error: 'Missing or invalid bookingId parameter',
      },
      { status: 400 }
    );
  }

  const soulprintVerified = await verifySoulprintInternal(request);

  try {
    const booking = await getBookingDetails(bookingId);

    if (!booking) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Booking not found',
          bookingId,
          soulprintVerified,
        },
        { status: 404 }
      );
    }

    // Optionally capture a lightweight snapshot for this hit.
    try {
      const soulprint = await initializeSoulprintInternal();
      const snapshot: ResonanceSnapshotModel = {
        timestamp: new Date().toISOString(),
        emotionalState: 'engaged',
        cognitiveLoad: 40,
        stability: soulprint.stability,
      } as any;

      const updated = await captureResonanceSnapshotInternal(soulprint, snapshot);
      await persistSoulprintInternal(updated);
    } catch (snapError) {
      console.error('Failed to capture resonance snapshot for booking GET:', snapError);
    }

    return NextResponse.json(
      {
        ok: true,
        booking,
        soulprintVerified,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching booking details:', error);

    return NextResponse.json(
      {
        ok: false,
        error: 'Failed to fetch booking details',
        bookingId,
        soulprintVerified,
      },
      { status: 500 }
    );
  }
}
