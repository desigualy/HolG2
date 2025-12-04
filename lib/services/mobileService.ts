// lib/services/mobileService.ts
import { routeThroughCanonical } from '@/lib/agents/canonicalRouter';

/**
 * Local MobileTip type mirror.
 * This is kept in sync with the canonical shape used across the app:
 * - id: stable key
 * - title/icon/description: copy surface
 * - steps: actionable bullet points
 * - note: optional extra guidance
 * - resonanceLevel: optional emotional intensity scalar
 */
export type MobileTip = {
  id: string;
  title: string;
  icon: string;
  description: string;
  steps: string[];
  note?: string;
  resonanceLevel?: number;
};

export async function getPersonalizedTips(
  resonance: number
): Promise<MobileTip[]> {
  try {
    /**
     * canonicalRouter signature:
     *   routeThroughCanonical(agentPath: string, handler: Function, ...args: any[])
     *
     * So:
     *   1. agentPath = "MsTravElle->MissTriv"
     *   2. handler  = passthrough (ctx) => ctx
     *   3. args     = config object with type + resonance
     */
    const result = await routeThroughCanonical(
      'MsTravElle->MissTriv',
      async (ctx: any) => ctx,
      {
        type: 'MOBILE_TIPS',
        resonance
      }
    );

    // result is typed as unknown from canonicalRouter, so we narrow here.
    const tips = (result as any)?.tips as MobileTip[] | undefined;

    return tips ?? getDefaultTips(resonance);
  } catch (_error) {
    // On any routing/agent failure, fall back to static tips.
    return getDefaultTips(resonance);
  }
}

function getDefaultTips(resonance: number): MobileTip[] {
  return [
    {
      id: 'battery',
      title: 'Sanctuary Power Preservation',
      icon: '🔋',
      description: "Gentle ways to extend your journey companion's energy",
      steps: [
        'Enable Calm Mode in settings',
        'Set screen brightness to automatic',
        'Disable unnecessary background journeys',
        'Use voice instead of typing when possible'
      ],
      note:
        resonance > 0.7
          ? 'Your current resonance helps conserve power naturally'
          : 'Lower brightness may help maintain calm focus',
      resonanceLevel: Math.min(0.9, resonance + 0.2)
    },
    {
      id: 'offline',
      title: 'Journeying Without Signal',
      icon: '📴',
      description: 'Access your path even when connection fades',
      steps: [
        'Save sanctuaries to your device before traveling',
        'Download journey maps at your resting place',
        'Capture voice notes for later synchronization',
        'Enable offline resonance caching'
      ],
      note: 'Your soulprint remains continuous offline',
      resonanceLevel: 0.8
    },
    {
      id: 'voice',
      title: 'Voice Sanctuary Commands',
      icon: '🎤',
      description: 'Gentle voice guidance for your journey',
      steps: [
        'Say "Show me calm places near here"',
        '"Navigate to next sanctuary" for directions',
        '"Remember this moment" to capture resonance',
        '"How is my journey energy?" for status'
      ],
      note: 'Speak naturally, we understand journey-tired voices',
      resonanceLevel: resonance
    },
    {
      id: 'calm',
      title: 'Maintaining Journey Calm',
      icon: '🧘',
      description: 'Reduce cognitive load while traveling',
      steps: [
        'Enable Gentle Notifications mode',
        'Use audio guidance instead of visual',
        'Set resonance reminders every 2 hours',
        'Activate screen curtain during overwhelming moments'
      ],
      note: 'Your emotional resonance guides these settings',
      resonanceLevel: Math.max(0.6, resonance)
    },
    {
      id: 'safety',
      title: 'Sanctuary Protection',
      icon: '🛡️',
      description: 'Keep your journey companion secure',
      steps: [
        'Enable Sanctuary Lock when resting',
        'Use resonance-based authentication',
        'Set automatic journey logging',
        'Activate Captain F@il-Safe watch'
      ],
      note: 'Your soulprint is your safest key',
      resonanceLevel: 0.9
    },
    {
      id: 'accessibility',
      title: 'Gentle Interaction Modes',
      icon: '♿',
      description: 'Adapt your sanctuary to your needs',
      steps: [
        'Try dyslexia-friendly font scaling',
        'Enable high-contrast resonance mode',
        'Set reduced motion journeys',
        'Activate cognitive load protection'
      ],
      note: 'Your sanctuary adapts to your journey rhythm',
      resonanceLevel: resonance
    }
  ];
}
