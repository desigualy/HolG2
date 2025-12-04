// utils/soulprintId.ts

import { v4 as uuidv4 } from 'uuid';
import { estimateResonanceFromLog } from '@/utils/resonanceUtils';

/**
 * Canonical soulprint identifier – stable-ish per user/session.
 */
export type SoulprintId = string;

export interface SoulprintContext {
  userId?: string | null;
  sessionId?: string | null;
  ipHash?: string | null;
  userAgent?: string | null;
}

/**
 * Simple, environment-safe hash helper that works in Edge and browser runtimes.
 * Replaces the previous Node 'crypto' hashing while keeping deterministic output.
 */
function simpleHashHex(input: string, length = 32): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x811c9dc5;

  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = (h1 * 16777619) >>> 0;
    h2 ^= ch << 1;
    h2 = (h2 * 16777619) >>> 0;
  }

  const hex = (h1.toString(16) + h2.toString(16)).padStart(length, '0');
  return hex.slice(0, length);
}

/**
 * Generate a deterministic-ish soulprint id from context,
 * falling back to a random UUID if we have nothing else.
 */
export function generateSoulprintId(
  context: SoulprintContext = {}
): SoulprintId {
  const { userId, sessionId, ipHash, userAgent } = context;

  const seed =
    userId ||
    sessionId ||
    ipHash ||
    userAgent ||
    uuidv4();

  const hash = simpleHashHex(seed, 32);

  return `sp_${hash}`;
}

/**
 * Best-effort parser – accepts both raw ids and prefixed ids.
 */
export function parseSoulprintId(
  value: string | null | undefined
): SoulprintId | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('sp_')) return trimmed;
  return `sp_${trimmed}`;
}

/**
 * High-level helper used across lib/auth, emotional and cognitive stacks.
 * It will:
 *  - try to reuse an existing id
 *  - fall back to generating a new one from the provided context
 */
export async function getSoulprint(context: {
  existingId?: string | null;
  userId?: string | null;
  sessionId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  recentEvents?: Array<{ resonance?: number; timestamp?: string }>;
} = {}): Promise<SoulprintId> {
  const existing = parseSoulprintId(context.existingId);
  if (existing) return existing;

  const ipHash =
    context.ip
      ? simpleHashHex(context.ip, 16)
      : null;

  const baseId = generateSoulprintId({
    userId: context.userId,
    sessionId: context.sessionId,
    ipHash,
    userAgent: context.userAgent,
  });

  // Minor variation based on recent emotional activity, but stable in practice.
  const resonance = estimateResonanceFromLog(context.recentEvents ?? []);
  const suffix = Math.round(resonance * 100)
    .toString(16)
    .padStart(2, '0');

  return `${baseId}${suffix}`;
}
