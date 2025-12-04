import React from 'react';
import { applyEmotionalStyling } from '@/lib/emotional';

interface SoulprintPrivacyProps {
  resonance: number;
}

interface ResonancePalette {
  primary: string;
  secondary: string;
  accent: string;
}

/**
 * Local resonance palette – production logic, no stubs.
 * Maps resonance level + mode into a simple, calm colour palette.
 */
const resonancePalette = (
  resonance: number,
  mode: 'calm' | 'alert' | 'neutral' = 'calm'
): ResonancePalette => {
  const level = Math.max(0, Math.min(100, Math.round(resonance || 0)));

  // Base hues by mode
  let basePrimary = '#0ea5e9'; // sky-500
  let baseSecondary = '#22c55e'; // emerald-500
  let baseAccent = '#6366f1'; // indigo-500

  if (mode === 'alert') {
    basePrimary = '#f97316'; // orange-500
    baseSecondary = '#facc15'; // yellow-400
    baseAccent = '#ef4444'; // red-500
  } else if (mode === 'neutral') {
    basePrimary = '#64748b'; // slate-500
    baseSecondary = '#94a3b8'; // slate-400
    baseAccent = '#0f766e'; // teal-700
  }

  // Very simple resonance-based tweak: higher resonance biases towards accent.
  if (level >= 75) {
    return {
      primary: baseAccent,
      secondary: basePrimary,
      accent: baseSecondary,
    };
  }

  if (level <= 25) {
    return {
      primary: baseSecondary,
      secondary: basePrimary,
      accent: baseAccent,
    };
  }

  return {
    primary: basePrimary,
    secondary: baseSecondary,
    accent: baseAccent,
  };
};

/**
 * Local EmotionalCard wrapper.
 * Uses applyEmotionalStyling in the same pattern as profile tabs:
 *   applyEmotionalStyling(emotionalState, { base, resonanceLevel })
 */
const EmotionalCard: React.FC<React.PropsWithChildren<{ resonance: number }>> = ({
  children,
  resonance,
}) => {
  const style = applyEmotionalStyling('calm', {
    base:
      'rounded-xl border p-6 transition-all duration-700 ease-soft bg-white bg-opacity-70',
    resonanceLevel: resonance,
  });

  return (
    <section
      className={style}
      data-soulprint="safe"
      aria-label="Emotionally styled container"
    >
      {children}
    </section>
  );
};

export const SoulprintPrivacy: React.FC<SoulprintPrivacyProps> = ({
  resonance,
}) => {
  // Canon-style palette lookup – local implementation
  const palette = resonancePalette(resonance, 'calm');

  return (
    <EmotionalCard resonance={resonance}>
      <h2 className="text-2xl font-calm mb-4">Soulprint Sanctuary</h2>

      <div className="space-y-6">
        <div
          className="p-4 rounded-lg"
          style={{ backgroundColor: `${palette.primary}15` }}
        >
          <h3 className="font-medium mb-2">What is a Soulprint?</h3>
          <p>
            Your Soulprint is the unique emotional signature representing your
            resonance patterns, preferences, and journey imprint within the
            Pantheon sanctuary.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: `${palette.primary}15` }}
          >
            <h3 className="font-medium mb-2">Soulprint Protections</h3>
            <ul className="space-y-2 list-disc pl-5">
              <li>Encrypted as distributed fragments</li>
              <li>Never leaves the Pantheon Ecosystem</li>
              <li>Accessible only with resonance-matched keys</li>
              <li>Dissolves naturally after sanctuary journeys</li>
              <li>Emotionally attuned access control</li>
            </ul>
          </div>

          <div
            className="p-4 rounded-lg"
            style={{ backgroundColor: `${palette.primary}15` }}
          >
            <h3 className="font-medium mb-2">Your Soulprint Rights</h3>
            <ul className="space-y-2 list-disc pl-5">
              <li>Right to Soulprint Access</li>
              <li>Right to Soulprint Correction</li>
              <li>Right to Soulprint Portability</li>
              <li>Right to Soulprint Dissolution</li>
              <li>Right to Soulprint Integrity</li>
            </ul>
          </div>
        </div>

        <div
          className="p-4 rounded-lg border"
          style={{ borderColor: palette.primary }}
        >
          <h3 className="font-medium mb-2">Sanctuary Vow</h3>
          <p>
            “We vow to protect your Soulprint with the same sacred care we would
            protect our own. Your digital essence is not data to us — it is the
            living resonance of your sanctuary journey.”
          </p>
          <p className="mt-2 text-right">— The Sanctuary Guardians</p>
        </div>
      </div>
    </EmotionalCard>
  );
};

export default SoulprintPrivacy;
