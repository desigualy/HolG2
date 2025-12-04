// hooks/agents/useMissTriv.ts
// Miss Triv agent hook.
//
// Replaces the previous AUTO-GENERATED STUB and exposes a
// consolidated interface over MissTrivContext + useMissTrivActivity.

'use client';

import { useMissTrivContext } from '@/context/MissTrivContext';
import { useMissTrivActivity } from '@/hooks/MissTriv/useMissTrivActivity';

export type MissTrivHookResult = ReturnType<typeof useMissTriv>;

/**
 * useMissTriv
 *
 * - Reads the MissTrivContext (interventions, harmonyScore, etc.)
 * - Wires in `useMissTrivActivity` for analytics-style activity tracking.
 *
 * Any component importing `useMissTriv` gets a single, coherent surface:
 *   const {
 *     interventions,
 *     interventionLogs,
 *     harmonyScore,
 *     setHarmonyScore,
 *     logIntervention,
 *     addIntervention,
 *     trackActivity,
 *   } = useMissTriv();
 */
export const useMissTriv = () => {
  const context = useMissTrivContext();
  const {
    trackActivity,
    logIntervention,
    interventions,
    addIntervention,
    harmonyScore,
    setHarmonyScore,
  } = useMissTrivActivity();

  // Prefer context values when present; fall back to activity hook bindings
  return {
    interventions: context?.interventions ?? interventions ?? [],
    interventionLogs: context?.interventionLogs ?? [],
    harmonyScore: context?.harmonyScore ?? harmonyScore ?? 85,
    setHarmonyScore: context?.setHarmonyScore ?? setHarmonyScore ?? (() => {}),

    logIntervention:
      context?.logIntervention ?? logIntervention ?? (() => undefined),
    addIntervention:
      context?.addIntervention ?? addIntervention ?? (() => undefined),

    trackActivity,
  };
};

export default useMissTriv;
