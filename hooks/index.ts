// hooks/index.ts
//
// Global hook entry point. Bundles all core hooks so that components
// can import from "@/hooks" without manually hunting per-folder.

export { useCognitiveLoad } from './cognitive/useCognitiveLoad';
export { useEmotionalTone } from './emotional/useEmotionalTone';
export { useResonanceLevel } from './emotional/useResonanceLevel';
export { useEmotionalDrift } from './emotional/useEmotionalDrift';

export { useOfflineStatus } from './offline/useOfflineStatus';
export { usePriceTrends } from './predictions/usePriceTrends';

export { useSession } from './auth/useSession';

export { default as useMissTriv } from './agents/useMissTriv';

// Default export kept for compatibility.
const __noop = (..._args: any[]) => null;
export default __noop;
