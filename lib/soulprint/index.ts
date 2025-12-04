// lib/soulprint/index.ts
export * from './soulprintService';

/**
 * Safe, non-sensitive soulprint marker used for data attributes.
 * Always constant and never derived from user identity.
 */
export const SOULPRINT_SAFE = '__soulprint_safe__';
