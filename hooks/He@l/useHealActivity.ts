// hooks/He@l/useHealActivity.ts
'use client';

import { trackEvent } from '@/lib/analytics';
import { useHealContext } from '@/context/HealContext';

export const useHealActivity = () => {
  // Use the provided hook instead of useContext(HealContext)
  const context = useHealContext();

  const trackActivity = (eventType: string, payload?: any) => {
    const baseName = `heal_${eventType}`;

    // Build a single encoded event name
    const eventName =
      payload !== undefined
        ? `${baseName}:${JSON.stringify(payload)}`
        : baseName;

    // Send to analytics – cast to satisfy EventPayload typing
    trackEvent(eventName as any);

    // Log to system if available
    if (context?.logHealing) {
      context.logHealing(
        `Activity: ${eventType} - ${JSON.stringify(payload)}`
      );
    }
  };

  return {
    trackActivity,
    logHealing: context?.logHealing,
    activeDistress: context?.activeDistress,
    addDistress: context?.addDistress,
    resolveDistress: context?.resolveDistress,
  };
};
