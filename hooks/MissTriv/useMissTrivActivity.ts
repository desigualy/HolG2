// hooks/MissTriv/useMissTrivActivity.ts
'use client';

import { trackEvent } from '@/lib/analytics';
import { useMissTrivContext } from '@/context/MissTrivContext';

export const useMissTrivActivity = () => {
  // Use the provided hook instead of useContext(MissTrivContext)
  const context = useMissTrivContext();

  const trackActivity = (eventType: string, payload?: any) => {
    const baseName = `misstriv_${eventType}`;

    // trackEvent only accepts a single argument, so we fold payload into the name
    const eventName =
      payload !== undefined
        ? `${baseName}:${JSON.stringify(payload)}`
        : baseName;

    // Send to analytics
    trackEvent(eventName as any);

    // Log to system if available
    if (context?.logIntervention) {
      context.logIntervention(
        `Activity: ${eventType} - ${JSON.stringify(payload)}`
      );
    }
  };

  return {
    trackActivity,
    logIntervention: context?.logIntervention,
    interventions: context?.interventions,
    addIntervention: context?.addIntervention,
    harmonyScore: context?.harmonyScore,
    setHarmonyScore: context?.setHarmonyScore,
  };
};
