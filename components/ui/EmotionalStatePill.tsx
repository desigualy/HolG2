'use client';

import React from 'react';

export interface EmotionalStatePillProps {
  state: string;
}

/**
 * Map raw state keys to human-friendly labels.
 */
const STATE_LABELS: Record<string, string> = {
  overwhelmed: 'Overwhelmed',
  anxious: 'Anxious',
  frustrated: 'Frustrated',
  confused: 'Confused',
  sad: 'Sad',
  'okay-ish': 'Okay-ish',
  calm: 'Calm',
  hopeful: 'Hopeful',
  other: 'Other / mixed',
};

/**
 * Very lightweight colour mapping – nothing clinical,
 * just enough visual feedback.
 */
function getStateClasses(state: string): string {
  const key = state.toLowerCase();

  if (key === 'overwhelmed' || key === 'anxious') {
    return 'bg-compassion-900/70 text-compassion-200 border-compassion-600/80';
  }

  if (key === 'frustrated' || key === 'confused') {
    return 'bg-amber-900/60 text-amber-100 border-amber-500/70';
  }

  if (key === 'sad') {
    return 'bg-sky-950/70 text-sky-100 border-sky-600/70';
  }

  if (key === 'calm' || key === 'okay-ish') {
    return 'bg-calm-900/70 text-calm-100 border-calm-500/70';
  }

  if (key === 'hopeful') {
    return 'bg-emerald-950/70 text-emerald-100 border-emerald-500/70';
  }

  // Fallback / unknown
  return 'bg-surface-900/70 text-resonance-100 border-border-subtle';
}

/**
 * EmotionalStatePill
 *
 * Tiny visual chip for showing a chosen emotional state.
 * Purely descriptive – no diagnosis, no judgement.
 */
export default function EmotionalStatePill({
  state,
}: EmotionalStatePillProps) {
  const label = STATE_LABELS[state] ?? state ?? 'Unspecified';

  return (
    <span
      className={[
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs',
        getStateClasses(state),
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <span className="h-2 w-2 rounded-full bg-current/80" />
      <span className="capitalize">{label}</span>
    </span>
  );
}
