// components/accessibility/CognitiveLoadReducer.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Brain, Volume2, VolumeX, Sun, Moon } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useNeurodiversity } from '@/context/NeurodiversityContext';

interface CognitiveLoadReducerProps {
  className?: string;
}

const hints = [
  'You can slow things down. There is no rush here.',
  'Shorter chunks are okay. One section at a time.',
  'You are allowed to re-read. Nothing disappears.',
  'It is okay to skip anything that feels heavy.',
  'Your pace, your rules. This interface adapts.',
  'You can toggle voice if reading is tiring.',
];

export const CognitiveLoadReducer: React.FC<CognitiveLoadReducerProps> = ({
  className,
}) => {
  const { profile, updateProfile } = useNeurodiversity();
  const [hintIndex, setHintIndex] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setHintIndex(prev => (prev + 1) % hints.length);
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  if (!mounted) return null;

  const prefersReducedMotion = profile?.prefersMinimalMotion ?? false;
  const prefersHighContrast = profile?.prefersHighContrast ?? false;
  // Allow this to exist even if NeurodiversityProfile doesn't declare it yet
  const prefersAudioSupport =
    (profile as any)?.prefersAudioSupport ?? false;

  type ToggleKey =
    | 'prefersMinimalMotion'
    | 'prefersHighContrast'
    | 'prefersAudioSupport';

  const toggle = (key: ToggleKey) => {
    if (!updateProfile) return;

    const currentValue = (profile as any)?.[key] ?? false;

    // updateProfile expects a partial profile object, not a function
    updateProfile({
      [key]: !currentValue,
    } as any);
  };

  return (
    <aside
      className={cn(
        'relative flex flex-col gap-3 overflow-hidden rounded-2xl border bg-slate-950/90 p-3.5 shadow-[0_0_40px_rgba(15,23,42,0.95)] backdrop-blur-xl sm:p-4',
        'border-slate-800/80',
        className,
      )}
      aria-label="Tools to reduce cognitive load and sensory strain"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.19),transparent_55%),radial-gradient(circle_at_bottom,_rgba(15,23,42,0.98),transparent_55%)]" />

      <div className="relative z-10 flex items-start gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-800/80 bg-slate-950/90 shadow-inner">
          <Brain className="h-4 w-4 text-sky-300" aria-hidden="true" />
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-100">
              Cognitive load tools
            </span>
            <span className="rounded-full border border-slate-700/80 bg-slate-900/80 px-2 py-0.5 text-[10px] text-sky-100">
              Neurodiversity aware
            </span>
          </div>
          <p className="text-[11px] text-slate-200/90">
            Quick toggles to make this space kinder to a tired or overloaded
            brain.
          </p>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {/* Reduced motion */}
        <button
          type="button"
          onClick={() => toggle('prefersMinimalMotion')}
          className={cn(
            'group flex flex-col gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-[11px]',
            'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
            prefersReducedMotion
              ? 'border-emerald-400/70 bg-emerald-500/10'
              : 'border-slate-800/80 bg-slate-950/80 hover:border-slate-600/80',
          )}
          aria-pressed={prefersReducedMotion}
        >
          <div className="flex items-center gap-1.5">
            <Sparkles
              className={cn(
                'h-3.5 w-3.5',
                prefersReducedMotion
                  ? 'text-emerald-300'
                  : 'text-slate-300 group-hover:text-sky-300',
              )}
              aria-hidden="true"
            />
            <span className="font-medium text-slate-100">
              Reduce visual motion
            </span>
          </div>
          <p className="text-[10px] text-slate-200/85">
            Softens animations and big jumps. Helpful for dizziness or visual
            overwhelm.
          </p>
        </button>

        {/* High contrast */}
        <button
          type="button"
          onClick={() => toggle('prefersHighContrast')}
          className={cn(
            'group flex flex-col gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-[11px]',
            'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
            prefersHighContrast
              ? 'border-amber-400/70 bg-amber-500/10'
              : 'border-slate-800/80 bg-slate-950/80 hover:border-slate-600/80',
          )}
          aria-pressed={prefersHighContrast}
        >
          <div className="flex items-center gap-1.5">
            {prefersHighContrast ? (
              <Sun
                className="h-3.5 w-3.5 text-amber-300"
                aria-hidden="true"
              />
            ) : (
              <Moon
                className="h-3.5 w-3.5 text-slate-300 group-hover:text-sky-300"
                aria-hidden="true"
              />
            )}
            <span className="font-medium text-slate-100">
              Boost contrast
            </span>
          </div>
          <p className="text-[10px] text-slate-200/85">
            Makes edges and text clearer. Helpful for eye strain or focus
            issues.
          </p>
        </button>

        {/* Audio support */}
        <button
          type="button"
          onClick={() => toggle('prefersAudioSupport')}
          className={cn(
            'group flex flex-col gap-1.5 rounded-xl border px-2.5 py-2.5 text-left text-[11px]',
            'transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400',
            prefersAudioSupport
              ? 'border-sky-400/70 bg-sky-500/10'
              : 'border-slate-800/80 bg-slate-950/80 hover:border-slate-600/80',
          )}
          aria-pressed={prefersAudioSupport}
        >
          <div className="flex items-center gap-1.5">
            {prefersAudioSupport ? (
              <Volume2
                className="h-3.5 w-3.5 text-sky-300"
                aria-hidden="true"
              />
            ) : (
              <VolumeX
                className="h-3.5 w-3.5 text-slate-300 group-hover:text-sky-300"
                aria-hidden="true"
              />
            )}
            <span className="font-medium text-slate-100">
              Add voice support
            </span>
          </div>
          <p className="text-[10px] text-slate-200/85">
            Signals that audio explanations or read-aloud options are welcome
            where available.
          </p>
        </button>
      </div>

      <div className="relative z-10 mt-1 rounded-xl border border-slate-800/90 bg-slate-950/90 px-3 py-2.5 shadow-inner">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-700/80 bg-slate-900/90">
            <Sparkles
              className="h-3 w-3 text-sky-300"
              aria-hidden="true"
            />
          </div>
          <p className="text-[10px] text-slate-100/90">
            {hints[hintIndex]}
          </p>
        </div>
      </div>
    </aside>
  );
};

export default CognitiveLoadReducer;
