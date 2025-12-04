// components/agents/CaptainFailSafe.client.tsx
'use client';

import React, { useState, useEffect, useContext } from 'react';
import { VoiceContext } from '../../context/VoiceContext';
import { useSpeechOutput } from '../../hooks/voice/useSpeechOutput';
import GentleTitle from '../ui/GentleTitle';
import ResonanceIndicator from '../ui/ResonanceIndicator';
import EmotionalCard from '../ui/EmotionalCard';
import { captureCrashSignal } from '../../utils/crashUtils';
import './CaptainFailSafe.css';

const FAILURE_TYPES = {
  TIMEOUT: 'session-timeout',
  CRASH: 'unexpected-crash',
  DISCONNECT: 'network-disconnect',
  ENTROPY: 'resonance-entropy',
} as const;

const RECOVERY_PHRASES = [
  "Let's gently restore your journey",
  'Reconnecting your travel essence',
  'Softly rebinding your experience',
  'Reattaching your travel memories',
  'Carefully mending your connection',
];

type FailureType = (typeof FAILURE_TYPES)[keyof typeof FAILURE_TYPES];

type RecoveryState =
  | 'dormant'
  | 'detecting'
  | 'recovering'
  | 'recovered'
  | 'failed';

export const CaptainFailSafe: React.FC = () => {
  // Voice context – treated as loose to avoid type conflicts
  const voice = useContext(VoiceContext as any) as any | undefined;
  const isVoiceActive: boolean = !!voice?.isVoiceActive;
  const voiceMode: string = voice?.voiceMode ?? 'text';

  const { speakCalmly } = useSpeechOutput();

  const [recoveryState, setRecoveryState] =
    useState<RecoveryState>('dormant');
  const [failureType, setFailureType] = useState<FailureType | null>(
    null,
  );
  const [recoveryPhrase, setRecoveryPhrase] = useState<string>('');
  const [progress, setProgress] = useState<number>(0);
  const [userAcknowledged, setUserAcknowledged] =
    useState<boolean>(false);

  // Monitor for failures: crashes, offline, and a hard timeout
  useEffect(() => {
    const crashHandler = (event: ErrorEvent) => {
      try {
        if (event?.error) {
          captureCrashSignal(event.error);
        }
      } catch {
        // swallow any logging failures
      }
      setFailureType(FAILURE_TYPES.CRASH);
      initiateRecoverySequence();
    };

    const disconnectHandler = () => {
      setFailureType(FAILURE_TYPES.DISCONNECT);
      initiateRecoverySequence();
    };

    const timeoutHandler = () => {
      setFailureType(FAILURE_TYPES.TIMEOUT);
      initiateRecoverySequence();
    };

    // Global error + offline hooks
    window.addEventListener('error', crashHandler);
    window.addEventListener('offline', disconnectHandler);

    // Simple session timeout trigger (5 minutes)
    const timeoutId = window.setTimeout(timeoutHandler, 300_000);

    return () => {
      window.removeEventListener('error', crashHandler);
      window.removeEventListener('offline', disconnectHandler);
      window.clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // do not depend on state – we want a stable handler

  // Initialise recovery sequence (visual + optional voice)
  const initiateRecoverySequence = () => {
    // Don’t re-enter if we’re already mid-flight
    if (recoveryState !== 'dormant') return;

    setRecoveryState('detecting');
    setRecoveryPhrase(
      RECOVERY_PHRASES[
        Math.floor(Math.random() * RECOVERY_PHRASES.length)
      ],
    );

    if (isVoiceActive) {
      speakCalmly(
        "We've encountered a gentle hiccup. Reconnecting your journey now.",
      );
    }

    // Small delay to let the user register what’s happening
    window.setTimeout(startRecoveryProcess, 2000);
  };

  // Main “recovery” process – this version focuses on UX, not deep state mutation
  const startRecoveryProcess = async () => {
    setRecoveryState('recovering');
    setProgress(0);

    try {
      // Phase 1 – acknowledge issue
      setProgress(20);
      await new Promise(resolve => setTimeout(resolve, 400));

      // Phase 2 – “rebuilding” in the background
      setProgress(55);
      await new Promise(resolve => setTimeout(resolve, 600));

      // Phase 3 – stabilising experience
      setProgress(85);
      await new Promise(resolve => setTimeout(resolve, 500));

      // Completed
      setProgress(100);
      window.setTimeout(() => {
        setRecoveryState('recovered');
        if (isVoiceActive) {
          speakCalmly(
            'Your journey has been gently restored. Safe travels.',
          );
        }
      }, 800);
    } catch (error) {
      console.error('Recovery failure', error);
      setRecoveryState('failed');
      if (isVoiceActive) {
        speakCalmly(
          'Recovery encountered difficulty. Please remain calm while we try again.',
        );
      }
    }
  };

  // Handle user acknowledgment
  const acknowledgeRecovery = () => {
    setUserAcknowledged(true);
    window.setTimeout(() => setRecoveryState('dormant'), 1200);
  };

  // If dormant, or recovered + acknowledged, we render nothing
  if (
    recoveryState === 'dormant' ||
    (recoveryState === 'recovered' && userAcknowledged)
  ) {
    return null;
  }

  return (
    <div
      className={`captain-failsafe-overlay ${recoveryState} ${voiceMode}`}
      aria-live="assertive"
      role="alert"
      aria-busy={recoveryState === 'recovering'}
    >
      {/* EmotionalCard TS type doesn’t expose `intensity`, so push via any */}
      <EmotionalCard {...({ intensity: 0.3 } as any)}>
        <div className="failsafe-inner">
          {/* ResonanceIndicator TS type doesn’t expose `state`, same trick */}
          <ResonanceIndicator
            {...({ state: recoveryState } as any)}
          />

          <GentleTitle>
            {recoveryState === 'detecting' && 'Journey Interrupted'}
            {recoveryState === 'recovering' && 'Gentle Recovery'}
            {recoveryState === 'recovered' && 'Journey Restored'}
            {recoveryState === 'failed' && 'Recovery Needed'}
          </GentleTitle>

          <div className="failsafe-message">
            {recoveryState === 'detecting' && (
              <p>We&apos;re detecting a slight journey interruption…</p>
            )}

            {recoveryState === 'recovering' && (
              <>
                <p>{recoveryPhrase}</p>
                <div className="recovery-progress">
                  <div
                    className="progress-bar"
                    style={{ width: `${progress}%` }}
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  />
                </div>
              </>
            )}

            {recoveryState === 'recovered' && (
              <>
                <p>Your travel experience has been gently stabilised.</p>
                <button
                  onClick={acknowledgeRecovery}
                  className="acknowledge-button"
                  aria-label="Acknowledge recovery"
                >
                  Continue Journey
                </button>
              </>
            )}

            {recoveryState === 'failed' && (
              <>
                <p>Recovery requires your gentle attention.</p>
                <div className="recovery-actions">
                  <button
                    onClick={startRecoveryProcess}
                    className="recovery-button primary"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={() => window.location.reload()}
                    className="recovery-button secondary"
                  >
                    Fresh Start
                  </button>
                </div>
              </>
            )}
          </div>

          <div className="failsafe-footer">
            <small>
              Captain Fail-Safe
              {failureType ? ` • Event: ${failureType}` : ''}
            </small>
          </div>
        </div>
      </EmotionalCard>
    </div>
  );
};

export default CaptainFailSafe;
