// utils/uuid.ts

/**
 * Secure UUID v4 Generator
 *
 * Uses cryptographically strong random values for UUID generation
 * Compliant with RFC 4122 version 4
 *
 * IMPORTANT: This implementation requires Web Crypto API support
 * (available in all modern browsers and Node.js 15+)
 */

// Local structural type to avoid cross-file coupling
type EmotionalState = string;

// Type guard for crypto availability
const isCryptoAvailable = (): boolean => {
  return (
    typeof globalThis.crypto !== 'undefined' &&
    typeof globalThis.crypto.getRandomValues === 'function'
  );
};

// Validate UUID format (RFC 4122 v4)
export const isValidUUID = (uuid: string): boolean => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    uuid
  );
};

// Main UUID generator function
export const generateUUID = (): string => {
  if (!isCryptoAvailable()) {
    throw new Error(
      'Crypto API unavailable - UUID generation requires secure random number support'
    );
  }

  const buffer = new Uint8Array(16);
  globalThis.crypto.getRandomValues(buffer);

  // Set version (4) and variant (RFC 4122) bits
  buffer[6] = (buffer[6] & 0x0f) | 0x40; // Version 4
  buffer[8] = (buffer[8] & 0x3f) | 0x80; // Variant 10

  const hexArray = Array.from(buffer, byte =>
    byte.toString(16).padStart(2, '0')
  );

  return [
    hexArray.slice(0, 4).join(''),
    hexArray.slice(4, 6).join(''),
    hexArray.slice(6, 8).join(''),
    hexArray.slice(8, 10).join(''),
    hexArray.slice(10).join(''),
  ].join('-');
};

// Additional utility for batch generation
export const generateUUIDBatch = (count: number): string[] => {
  if (count <= 0 || !Number.isInteger(count)) {
    throw new Error('Batch count must be a positive integer');
  }

  const uuids: string[] = [];
  const uniquenessSet = new Set<string>();

  for (let i = 0; i < count; i++) {
    let uuid: string;
    let attempts = 0;

    do {
      uuid = generateUUID();
      attempts++;

      if (attempts > 5) {
        throw new Error('UUID collision detected during batch generation');
      }
    } while (uniquenessSet.has(uuid));

    uniquenessSet.add(uuid);
    uuids.push(uuid);
  }

  return uuids;
};

// Emotional UUID helper
export const generateEmotionalUUID = (state: EmotionalState): string => {
  const emotionalPrefix = state.substring(0, 3).toUpperCase();
  const timestamp = Date.now().toString(16);

  // Use a UUID-derived hex string as the random part (browser + Node safe)
  const randomPart = generateUUID().replace(/-/g, '').slice(0, 16);

  return `${emotionalPrefix}-${timestamp}-${randomPart}`;
};
