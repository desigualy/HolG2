// lib/quantum/quantumEntanglement.ts

import { SoulprintCrypto } from '@/lib/security/soulprintCrypto';

export interface EntanglementPayload {
  soulprintId: string;
  resonance: number;
  metadata?: Record<string, unknown>;
}

export interface EntanglementResult {
  token: string;
  checksum: string;
}

/**
 * Generates a stable-ish "entanglement token" tying a soulprint
 * to a resonance snapshot. Used by higher-level soulprint services.
 */
export function createEntanglementToken(
  payload: EntanglementPayload,
  secret: string
): EntanglementResult {
  const crypto = new SoulprintCrypto({ secretKey: secret });
  const serialized = JSON.stringify({
    soulprintId: payload.soulprintId,
    resonance: payload.resonance,
    metadata: payload.metadata ?? {}
  });

  const { cipherText, iv, tag } = crypto.encrypt(serialized);
  const token = `${cipherText}.${iv}.${tag}`;

  const checksum = Buffer.from(
    require('crypto')
      .createHash('sha256')
      .update(token)
      .digest('hex')
  ).toString('hex');

  return { token, checksum };
}
