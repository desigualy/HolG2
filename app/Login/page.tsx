// app/Login/page.tsx
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';

import resonanceCache from '@/lib/resonance/resonanceCache';
import { applyDyslexiaStyles } from '@/lib/accessibility/applyDyslexiaStyles';
import { emotionalTruncate } from '@/utils/emotionalTruncate';

import DogsBodLoader from '@/components/DogsBod-i/DogsBodLoader';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';
import VoiceRecognition from '@/components/voice/VoiceRecognition';
import HealMonitor from '@/components/He@l/HealMonitor';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import LoginForm from '@/components/auth/LoginForm';
import CaptainFailSafe from '@/components/CaptainFailSafe/CaptainFailSafe';

import { Suspense } from 'react';

// -----------------------------------------------------------------------------
// Safe shims for missing exports (soulprint, oracle, auth)
// -----------------------------------------------------------------------------

async function captureLoginSoulprint(params: {
  action: string;
  resonance: any;
}) {
  try {
    const mod = await import('@/lib/soulprint/soulprintService');
    const fn = (mod as any).captureSoulprint;
    if (typeof fn === 'function') {
      await fn(params);
    }
  } catch {
    // non-critical telemetry
  }
}

async function triggerLoginOracle(resonance: any) {
  try {
    const mod = await import('@/lib/agents/oracle');
    const fn = (mod as any).triggerOracleResonance;
    if (typeof fn === 'function') {
      await fn('SANCTUARY_ENTRANCE', resonance);
    }
  } catch {
    // UX sugar; ignore failures
  }
}

async function checkAuthenticated(): Promise<boolean> {
  try {
    const mod = await import('@/lib/auth/auth');
    const fn = (mod as any).isAuthenticated;
    if (typeof fn === 'function') {
      return await fn();
    }
  } catch {
    // if auth layer is missing, treat as not authenticated
  }
  return false;
}

// -----------------------------------------------------------------------------
// Relaxed component wrappers
// -----------------------------------------------------------------------------

const ResonanceIndicatorAny = ResonanceIndicator as any;
const VoiceRecognitionAny = VoiceRecognition as any;
const DogsBodLoaderAny = DogsBodLoader as any;
const LoginFormAny = LoginForm as any;
const CaptainFailSafeAny = CaptainFailSafe as any;

// -----------------------------------------------------------------------------
// Metadata
// -----------------------------------------------------------------------------

export const metadata: Metadata = {
  title: 'Sanctuary Entrance | Return to Your Journey',
  description: 'Calmly re-enter your travel sanctuary',
  alternates: {
    canonical: '/Login',
  },
};

// -----------------------------------------------------------------------------
// Page
// -----------------------------------------------------------------------------

export default async function LoginPage() {
  // Check if user is already authenticated
  if (await checkAuthenticated()) {
    redirect('/');
  }

  // resonanceCache is an object; call method off it
  const resonance =
    (await (resonanceCache as any).getSessionResonance?.()) ?? 'calm';

  // Capture login intent for soulprint continuity
  await captureLoginSoulprint({
    action: 'LOGIN_PAGE_VIEWED',
    resonance,
  });

  // Activate Oracle resonance for welcoming atmosphere
  await triggerLoginOracle(resonance);

  // apply dyslexia styles as side-effect only
  applyDyslexiaStyles(resonance as any);
  const dyslexiaClass = '';

  return (
    <div className={`calm-container ${dyslexiaClass}`}>
      {/* HealMonitor uses its own context; no resonance prop */}
      <HealMonitor />
      <CaptainFailSafeAny context="LOGIN" />

      <div className="resonance-wrapper">
        <ResonanceIndicatorAny level={resonance} />
        <GentleTitle>Return to Your Sanctuary</GentleTitle>

        <CalmSection title="Sanctuary Entrance">
          <p className="calm-intro">
            {emotionalTruncate(
              'Welcome back, traveler. Re-enter your journey sanctuary with voice or gentle touch. Your path awaits.',
              { maxLength: 120 }
            )}
          </p>

          <div className="voice-guidance">
            <VoiceRecognitionAny
              resonance={resonance}
              onVoiceCommand={(transcript: string) => {
                // Process login voice commands
                console.log('Login voice command:', transcript);
              }}
            />
            <span className="voice-prompt">
              Say &quot;I am [name] with passphrase [phrase]&quot; or &quot;Login with email&quot;
            </span>
          </div>

          <Suspense fallback={<DogsBodLoaderAny resonance={resonance} />}>
            <LoginFormAny resonance={resonance} />
          </Suspense>

          <div className="alternative-entries">
            <a href="/Register" className="calm-link">
              Create New Sanctuary
            </a>
            <span className="divider">•</span>
            <a href="/auth/reset" className="calm-link">
              Remember My Path
            </a>
          </div>
        </CalmSection>

        <div className="calm-assurance">
          <h3 className="gentle-minititle">Sanctuary Promise</h3>
          <p>No sudden sounds. No rushing. Your emotional resonance is protected.</p>
        </div>
      </div>
    </div>
  );
}
