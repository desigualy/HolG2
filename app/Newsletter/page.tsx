// app/Newsletter/page.tsx
import type { Metadata } from 'next';
import React from 'react';

import CalmSection from '@/components/ui/CalmSection';
import NewsletterForm from '@/components/Newsletter/NewsletterForm';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';
import CartElleOverlay from '@/components/Mapseer/CartElleOverlay';

import { getNeurodiverseTimings } from '@/utils/neurodiverseTime';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

import HealMonitor from '@/components/He@l/HealMonitor';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import DogsBodLoader from '@/components/DogsBod/DogsBodLoader';

import { captureSoulprint } from '@/lib/soulprint/soulprintService';

export const metadata: Metadata = {
  title: 'Newsletter | HolidayGo2',
  description:
    'Gentle travel inspiration, neurodiverse-friendly tips, and emotionally aware trip ideas straight to your inbox.',
};

/**
 * Newsletter landing page.
 *
 * This is intentionally simple: it logs a soulprint event on first render
 * and then renders a calm, low-cognitive-load subscription surface.
 */
async function registerSoulprintView() {
  try {
    await captureSoulprint('calm', {
      action: 'newsletter-view',
      source: 'newsletter-page',
      context: {
        location: 'newsletter',
      },
    });
  } catch {
    // Soulprint capture is best-effort – never block page render.
  }
}

export default async function NewsletterPage() {
  // Fire and forget – no need to await in render path, but because this is
  // an async server component, we can safely trigger the registration here.
  registerSoulprintView();

  const timings = getNeurodiverseTimings?.('newsletter' as any) ?? {};
  const privacySeconds =
    typeof (timings as any).privacyRefreshSeconds === 'number'
      ? Math.max(1, Math.round((timings as any).privacyRefreshSeconds))
      : 90;

  const dyslexiaStyles = applyDyslexiaStyles?.(true) ?? {};
  const containerClass =
    (dyslexiaStyles as any).container ?? 'calm-container';
  const introClass = (dyslexiaStyles as any).intro ?? 'calm-intro';

  const resonanceSummary = emotionalTruncate(
    'Soft, steady resonance designed for gentle focus and low-pressure planning.',
    {
      maxLength: 140,
    },
  );

  // Numeric resonance score used by the subscription service
  const resonanceScore = 0.7;

  return (
    <main className={containerClass}>
      {/* Ambient helpers – these components read from their own contexts/hooks */}
      <HealMonitor />
      <DogsBodLoader />
      <CaptainFailSafe />

      <section className="mx-auto flex max-w-4xl flex-col gap-6 py-8">
        <header className="space-y-2 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Travel Whispers Newsletter
          </h1>
          <p className={introClass}>
            Quiet inspiration, tested tools, and emotionally safer
            travel ideas, tuned for neurodiverse and sensitive
            travellers.
          </p>
        </header>

        <CalmSection title="Stay in Resonance">
          <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <ResonanceIndicator />
              <p className="text-sm text-muted-foreground">
                {resonanceSummary}
              </p>
              <p className="text-xs text-muted-foreground">
                Privacy heartbeat updates roughly every {privacySeconds}
                s. No tracking pixels, no dark-pattern funnels – just a
                simple ledger of consent.
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <VoiceRecognition />
            </div>
          </div>

          <NewsletterForm resonance={resonanceScore} />

          <p className="mt-4 text-xs text-muted-foreground">
            You can unsubscribe in one click at any time. We&apos;d
            rather lose a subscriber than your trust.
          </p>
        </CalmSection>
      </section>

      {/* Cart-Elle overlay stays available so users can drop straight into planning */}
      <CartElleOverlay />
    </main>
  );
}
