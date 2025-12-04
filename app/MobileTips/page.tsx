// app/MobileTips/page.tsx
import type { Metadata } from 'next';
import { Suspense } from 'react';

import CalmSection from '@/components/ui/CalmSection';
import MobileTipCard from '@/components/MobileTips/MobileTipCard';

import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';
import { getPersonalizedTips } from '@/lib/services/mobileService';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

import HealMonitor from '@/components/He@l/HealMonitor';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';
import VoiceStatus from '@/components/voice/VoiceStatus';
import GentleTitle from '@/components/ui/GentleTitle';

// -----------------------------------------------------------------------------
// Safe shims for soulprint + Ms Trav-Elle
// -----------------------------------------------------------------------------

async function captureMobileSoulprint(params: {
  action: string;
  resonance: any;
}) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {}
}

async function triggerMsTravElleEvent(context: string, resonance: any) {
  try {
    const mod = await import('@/lib/agents/msTravElle');
    const fn = (mod as any).triggerMsTravElle;
    if (typeof fn === 'function') {
      await fn(context, resonance);
    }
  } catch {}
}

// -----------------------------------------------------------------------------
// Relaxed wrappers
// -----------------------------------------------------------------------------

const CaptainFailSafeAny = CaptainFailSafe as any;
const ResonanceIndicatorAny = ResonanceIndicator as any;
const VoiceRecognitionAny = VoiceRecognition as any;
const DogsBodLoaderAny = DogsBodLoader as any;
const CartElleOverlayAny = CartElleOverlay as any;
const VoiceStatusAny = VoiceStatus as any;

// -----------------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Journey Companion Tips | Mobile Sanctuary Guide',
  description: 'Gentle guidance for traveling with your mobile sanctuary',
  alternates: {
    canonical: '/MobileTips',
  },
};

// -----------------------------------------------------------------------------
// Temporary resonance (placeholder until resonanceCache wired)
// -----------------------------------------------------------------------------

async function getSessionResonance(): Promise<number> {
  return 70;
}

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function MobileTipsPage() {
  const resonance = await getSessionResonance();

  await captureMobileSoulprint({
    action: 'MOBILE_TIPS_VIEWED',
    resonance,
  });

  await triggerMsTravElleEvent('MOBILE_GUIDANCE', resonance);

  applyDyslexiaStyles(resonance as any);

  const intro = emotionalTruncate(
    'Gentle wisdom for journeying with your mobile sanctuary. Discover calm ways to travel protected.',
    { maxLength: 120 }
  );

  // Unified neurodiverse timing engine via relaxed call
  const { notificationMs: tunedTimeMs } = (getNeurodiverseTimings as any)(
    'CURIOUS', // EmotionalState
    10,        // numeric cognitive load (LOW)
    {
      baseTransitionMs: 600,
      baseNotificationMs: 1800,
    }
  );

  const tunedTime = Math.max(1, Math.round(tunedTimeMs / 1000));

  return (
    <div className="calm-container">
      {/* HealMonitor uses its own internal context; no resonance prop */}
      <HealMonitor />
      <CaptainFailSafeAny context="MOBILE_GUIDANCE" />

      <div className="resonance-wrapper">
        <ResonanceIndicatorAny level={resonance} />
        <GentleTitle>Your Mobile Sanctuary Guide</GentleTitle>

        <CalmSection title="Journey Companion Tips">
          <p className="calm-intro">{intro}</p>

          <div className="text-xs opacity-70 mb-3">
            Last updated ~{tunedTime}s
          </div>

          <div className="voice-guidance">
            <VoiceRecognitionAny
              resonance={resonance}
              onVoiceCommand={(transcript: string) => {
                console.log('Mobile tips voice command:', transcript);
              }}
            />
            <span className="voice-prompt">
              Say &quot;Read battery tips&quot; or &quot;Show me calm travel advice&quot;
            </span>
          </div>

          <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
            <MobileTipsContent resonance={resonance} />
          </Suspense>
        </CalmSection>

        <div className="cart-elle-container">
          <CartElleOverlayAny
            resonance={resonance}
            visible={true}
            intensity={resonance}
          />
        </div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Inner Content
// -----------------------------------------------------------------------------

async function MobileTipsContent({ resonance }: { resonance: number }) {
  try {
    const tips = await getPersonalizedTips(resonance);

    return (
      <div className="mobile-tips-grid">
        {tips.map((tip: any, index: number) => (
          <MobileTipCard
            key={tip.id}
            tip={tip}
            index={index}
            resonance={resonance}
          />
        ))}
      </div>
    );
  } catch {
    return (
      <div className="calm-error">
        <h3 className="gentle-subtitle">Journey Guide Unavailable</h3>
        <p>
          The path to mobile wisdom is temporarily misty. We&apos;re restoring calm.
        </p>
        <VoiceStatusAny prompt="Please check back shortly" />
      </div>
    );
  }
}
