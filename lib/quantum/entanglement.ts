// lib/quantum/entanglement.ts

import { createEntanglementToken, EntanglementPayload, EntanglementResult } from './quantumEntanglement';

/**
 * Public API wrapper used elsewhere in the codebase.
 */
export function quantumEntanglement(
  payload: EntanglementPayload
): EntanglementResult {
  const secret = process.env.SOULPRINT_SECRET || 'fallback-soulprint-secret';
  return createEntanglementToken(payload, secret);
}

export type { EntanglementPayload, EntanglementResult } from './quantumEntanglement';
