'use client';

import React from 'react';
import useMsTravElle from '@/hooks/agents/useMsTravElle';
import { useEmotionalResonance } from '@/hooks/emotional/useEmotionalResonance';
import { useSoulprintContinuity } from '@/hooks/soulprint/useSoulprintContinuity';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';
import EmotionalCard from '@/components/ui/EmotionalCard';
import GentleTitle from '@/components/ui/GentleTitle';
import CalmSection from '@/components/ui/CalmSection';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

interface RecommendationsClientProps {
  resonance: number;
}

// Minimal bridge from a numeric resonance (0–1) into an EmotionalState-like
// object for EmotionalCard. Using `any` keeps strict typing in the shared
// EmotionalCard while avoiding type drift here.
const deriveEmotionalStateFromResonance = (value: number): any => {
  const clamped = Math.max(0, Math.min(1, value || 0));

  const intensity = 0.3 + clamped * 0.5;
  const coherence = 0.4 + clamped * 0.5;
  const trust = 0.5 + clamped * 0.4;

  const stressLevel = 0.5 - clamped * 0.3;
  const fatigueLevel = 0.4 - clamped * 0.25;
  const overwhelmLevel = 0.45 - clamped * 0.3;

  let moodLabel = 'steady';
  if (clamped < 0.25) moodLabel = 'tired';
  else if (clamped < 0.5) moodLabel = 'soft';
  else if (clamped < 0.75) moodLabel = 'engaged';
  else moodLabel = 'bright';

  return {
    intensity,
    coherence,
    trust,
    stressLevel: Math.max(0, Math.min(1, stressLevel)),
    fatigueLevel: Math.max(0, Math.min(1, fatigueLevel)),
    overwhelmLevel: Math.max(0, Math.min(1, overwhelmLevel)),
    moodLabel,
    tags: ['ms-trav-elle-session'],
  };
};

const RecommendationsClient: React.FC<RecommendationsClientProps> = ({
  resonance,
}) => {
  // We don’t assume specific shapes; we just let the hooks run.
  const msTravElle: any = useMsTravElle();
  const emotional: any = useEmotionalResonance();
  const soulprint: any = useSoulprintContinuity();
  const voice: any = useVoiceProcessing();

  const transcript = voice?.transcript ?? '';
  const suggestions = msTravElle?.suggestions ?? [];
  const currentResonance = emotional?.resonance ?? resonance;

  const resonancePercent = Math.round((currentResonance || 0) * 100);
  const emotionalState = deriveEmotionalStateFromResonance(
    currentResonance || 0,
  );

  return (
    <div className="calm-container">
      <CalmSection
        title="Ms Trav-Elle Recommendations"
        subtitle="Emotion-aware journey suggestions based on your current session"
      >
        <header className="mb-6 space-y-2">
          <GentleTitle>Journey Suggestions from Ms Trav-Elle</GentleTitle>
          <div className="flex items-center gap-3 text-sm text-zinc-500">
            <ResonanceIndicator
              size="small"
              resonanceLevel={resonancePercent}
            />
            <span>
              Session resonance:{' '}
              {Math.round((currentResonance || 0) * 10)}/10
            </span>
            {soulprint?.sessionId && (
              <span>· Soulprint: {soulprint.sessionId}</span>
            )}
          </div>
        </header>

        <div className="grid gap-4 md:grid-cols-2">
          <EmotionalCard
            title="Live Guidance"
            emotionalState={emotionalState}
          >
            <p className="text-sm text-zinc-600">
              Ms Trav-Elle is watching your emotional load, soulprint
              continuity and voice context to keep recommendations gentle and
              neurodivergent-friendly.
            </p>
            {transcript && (
              <p className="mt-3 text-xs text-zinc-500">
                Last heard:{' '}
                <span className="font-mono">“{transcript}”</span>
              </p>
            )}
          </EmotionalCard>

          <EmotionalCard
            title="Session Context"
            emotionalState={emotionalState}
          >
            <ul className="space-y-1 text-sm text-zinc-600">
              {msTravElle?.mode && (
                <li>
                  <span className="font-medium">Mode:</span>{' '}
                  {msTravElle.mode}
                </li>
              )}
              {msTravElle?.focus && (
                <li>
                  <span className="font-medium">Focus:</span>{' '}
                  {msTravElle.focus}
                </li>
              )}
              {soulprint?.lastSnapshotTime && (
                <li>
                  <span className="font-medium">Last snapshot:</span>{' '}
                  {new Date(soulprint.lastSnapshotTime).toLocaleString()}
                </li>
              )}
            </ul>
          </EmotionalCard>
        </div>

        <section className="mt-8 space-y-3">
          <h2 className="text-lg font-semibold text-emerald-800">
            Suggested Paths
          </h2>
          {Array.isArray(suggestions) && suggestions.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {suggestions.map((suggestion: any, idx: number) => {
                const suggestionResonance =
                  suggestion.resonance ?? currentResonance;
                const suggestionState = deriveEmotionalStateFromResonance(
                  suggestionResonance || 0,
                );

                return (
                  <EmotionalCard
                    key={suggestion.id ?? idx}
                    title={suggestion.title ?? `Option ${idx + 1}`}
                    emotionalState={suggestionState}
                  >
                    <p className="text-sm text-zinc-600">
                      {suggestion.description ??
                        'Emotion-aware journey option from Ms Trav-Elle.'}
                    </p>
                  </EmotionalCard>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-zinc-500">
              No explicit suggestions yet. Continue speaking your preferences or
              browsing journeys and Ms Trav-Elle will adapt.
            </p>
          )}
        </section>
      </CalmSection>
    </div>
  );
};

export default RecommendationsClient;
