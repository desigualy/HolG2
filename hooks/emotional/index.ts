// hooks/emotional/index.ts
//
// Central export hub for emotional-state related hooks.
// These hooks power:
//  - resonance-aware UI responses
//  - emotion softening,
//  - gentle-travel suggestions,
//  - emotional drift detection.

'use client';

export { useEmotionalTone } from './useEmotionalTone';
export { useResonanceLevel } from './useResonanceLevel';
export { useEmotionalDrift } from './useEmotionalDrift';

// Legacy default export
const __noop = (..._args: any[]) => null;
export default __noop;
