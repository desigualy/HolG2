// lib/accessibility/index.ts
//
// Barrel exports for accessibility helpers used across the app.
// This keeps all accessibility logic in one place for imports like:
//
//   import { applyDyslexiaStyles, normalizeTextForReading } from '@/lib/accessibility';
//
// No logic in here – just a clean re-export surface.

export * from './applyDyslexiaStyles';
export * from './fontAdjustments';
export * from './textNormalization';
export * from './voiceProcessing';
