// lib/services/newsletterService.ts
import { routeThroughCanonical } from '@/lib/agents/canonicalRouter';

interface CanonicalRouteResult {
  success: boolean;
  message?: string;
  [key: string]: unknown;
}

interface SoulprintCapturePayload {
  action: string;
  resonance: number;
  details?: Record<string, unknown>;
}

/**
 * Minimal, non-throwing soulprint capture for newsletter flows.
 */
async function captureSoulprint(payload: SoulprintCapturePayload): Promise<void> {
  try {
    await fetch('/api/soulprint/capture', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
  } catch (error) {
    // Soul logging should never break the user journey
    console.warn('Soulprint capture failed for newsletter subscription', error);
  }
}

export async function subscribeToNewsletter(
  email: string,
  frequency: string,
  resonance: number
): Promise<{ success: boolean; message?: string }> {
  try {
    // Route through Ch@ agent for gentle subscription
    const result = (await routeThroughCanonical(
      'Ch@->MissTriv',                // agentPath: string (matches canonicalRouter signature)
      async (ctx: any) => ctx,        // passthrough handler
      {
        type: 'NEWSLETTER_SUBSCRIPTION',
        email,
        frequency,
        resonance
      }                               // passed via ...args
    )) as CanonicalRouteResult;

    if (result.success) {
      await captureSoulprint({
        action: 'NEWSLETTER_SUBSCRIBED',
        resonance,
        details: { email, frequency }
      });

      return {
        success: true,
        message:
          'Journey whispers will find you gently. Expect the first in 1–2 moon cycles.'
      };
    }

    return {
      success: false,
      message:
        result.message ||
        'The whisper path is currently misty. Please try again later.'
    };
  } catch (error) {
    return {
      success: false,
      message:
        'Connection to whisper network failed. Oracle is stabilizing the resonance.'
    };
  }
}
