// lib/resonance/cmatrix.ts

export interface CMatrixInput {
  resonance: number;
  cognitiveScore?: number;
  noise?: number;
}

export interface CMatrixOutput {
  stability: number; // 0–1
  confidence: number; // 0–1
  recommendedDelayMs: number;
}

/**
 * Core C-Matrix overlay – merges resonance with cognitive/noise metrics
 * to decide how aggressively we should act.
 */
export function CMatrixOverlay(input: CMatrixInput): CMatrixOutput {
  const r = Math.min(1, Math.max(0, input.resonance));
  const cog = Math.min(1, Math.max(0, (input.cognitiveScore ?? 50) / 100));
  const noise = Math.min(1, Math.max(0, input.noise ?? 0.1));

  const stability = Math.max(
    0,
    Math.min(1, r * 0.6 + cog * 0.3 - noise * 0.2),
  );
  const confidence = Math.max(
    0,
    Math.min(1, r * 0.5 + (1 - noise) * 0.5),
  );

  const recommendedDelayMs =
    stability < 0.3 ? 1500 : stability < 0.6 ? 750 : 150;

  return { stability, confidence, recommendedDelayMs };
}

/**
 * Synchronous activation helper used by hooks.
 * Thin wrapper around CMatrixOverlay for call-site clarity.
 */
export function activateCmatrixOverlay(
  input: CMatrixInput,
): CMatrixOutput {
  return CMatrixOverlay(input);
}

/**
 * Async trigger helper – same maths, but Promise-based so
 * you can `await` it inside async flows without extra wrapping.
 */
export async function triggerCmatrixOverlay(
  input: CMatrixInput,
): Promise<CMatrixOutput> {
  const result = CMatrixOverlay(input);

  // Hook point: this is where you’d fan out to oracle/soulprint
  // or emit mesh telemetry if/when you’re ready.
  return result;
}
