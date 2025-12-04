// components/accessibility/CognitiveLoadReducer.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { Sparkles, Brain, Volume2, VolumeX } from 'lucide-react';
import { cn } from '@/utils/cn';
import { useNeurodiversity } from '@/context/NeurodiversityContext';

interface CognitiveLoadReducerProps {
  className?: string;
  level?: number;
  onLevelChange?: React.Dispatch<React.SetStateAction<number>>;
}

const hints = [
  'You can slow things down. There is no rush here.',
  'Shorter chunks are okay. One section at a time.',
  'You are allowed to re-read. Nothing disappears.',
  'It is okay to skip anything that feels heavy.',
  'Your pace, your rules. This interface adapts.',
  'You can toggle voice if reading is tiring.'
];

export const CognitiveLoadReducer: React.FC<CognitiveLoadReducerProps> = ({
  className,
  level,
  onLevelChange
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
  const prefersAudioSupport = (profile as any)?.prefersAudioSupport ?? false;

  const toggle = (
    key: 'prefersMinimalMotion' | 'prefersHighContrast' | 'prefersAudioSupport'
  ) => {
    if (!updateProfile) return;

    const currentValue =
      key === 'prefersMinimalMotion'
        ? prefersReducedMotion
        : key === 'prefersHighContrast'
        ? prefersHighContrast
        : prefersAudioSupport;

    updateProfile({
      [key]: !currentValue
    } as any);
  };

  // If the parent passes level/onLevelChange (like AlertsDashboard does),
  // we respect them as the source of truth, but this component does not
  // currently modify them. They are accepted to satisfy the prop contract
  // and avoid TS2322.
  const _simplificationLevel = level ?? 0;
  void _simplificationLevel;
  void onLevelChange;

  return (
    <aside
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-slate-950/90 backdrop-blur-xl',
        'border-slate-800/80 shadow-[0_0_40px_rgba(15,23,42,0.95)]',
        'flex flex-col gap-3 p-3.5 sm:p-4',
        className
      )}
      aria-label="Tools to reduce cognitive load and sensory strain"
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(125,211,252,0.10),transparent_60%),radial-gradient(circle_at_bottom,_rgba(45,212,191,0.12),transparent_60%)]" />
      <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full border border-sky-400/30 bg-sky-500/10 blur-xl" />

      <div className="relative z-10 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 border border-slate-700/80 shadow-inner">
            <Brain className="h-4 w-4 text-sky-300" aria-hidden="true" />
          </span>
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-100">
              Cognitive load helper
            </p>
            <p className="text-[10px] text-slate-300/90">
              Tune motion, contrast, and audio to match your brain&rsquo;s pacing.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        <button
          type="button"
          onClick={() => toggle('prefersMinimalMotion')}
          className={cn(
            'group flex flex-col items-start gap-1 rounded-xl border px-2.5 py-2 text-left transition-all',
            'border-slate-800 bg-slate-900/80 hover:border-sky-500/50 hover:bg-slate-900',
            prefersReducedMotion && 'border-sky-400/70 bg-slate-900/90'
          )}
        >
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border border-slate-700">
              <span className="block h-2 w-2 rounded-full bg-sky-300" />
            </span>
            <span className="font-medium text-slate-100 text-[11px]">
              Reduce movement
            </span>
          </div>
          <p className="text-[10px] text-slate-300/90">
            Calms animations and transitions. Useful for ADHD, migraine, or sensory overload.
          </p>
        </button>

        <button
          type="button"
          onClick={() => toggle('prefersHighContrast')}
          className={cn(
            'group flex flex-col items-start gap-1 rounded-xl border px-2.5 py-2 text-left transition-all',
            'border-slate-800 bg-slate-900/80 hover:border-amber-400/50 hover:bg-slate-900',
            prefersHighContrast && 'border-amber-300/80 bg-slate-900/90'
          )}
        >
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border border-slate-700">
              <span className="block h-2 w-2 rounded-sm bg-amber-300" />
            </span>
            <span className="font-medium text-slate-100 text-[11px]">
              Boost contrast
            </span>
          </div>
          <p className="text-[10px] text-slate-300/90">
            Makes edges and text clearer. Helpful for eye strain or focus issues.
          </p>
        </button>

        <button
          type="button"
          onClick={() => toggle('prefersAudioSupport')}
          className={cn(
            'group flex flex-col items-start gap-1 rounded-xl border px-2.5 py-2 text-left transition-all',
            'border-slate-800 bg-slate-900/80 hover:border-emerald-400/50 hover:bg-slate-900',
            prefersAudioSupport && 'border-emerald-300/80 bg-slate-900/90'
          )}
        >
          <div className="flex items-center gap-1.5">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-slate-950 border border-slate-700">
              {prefersAudioSupport ? (
                <Volume2 className="h-3 w-3 text-emerald-300" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3 w-3 text-slate-300 group-hover:text-emerald-300" aria-hidden="true" />
              )}
            </span>
            <span className="font-medium text-slate-100 text-[11px]">
              Add voice support
            </span>
          </div>
          <p className="text-[10px] text-slate-300/90">
            Signals that audio explanations or read-aloud options are welcome where available.
          </p>
        </button>
      </div>

      <div className="relative z-10 mt-1 rounded-xl border border-slate-800/90 bg-slate-950/90 px-3 py-2.5 shadow-inner">
        <div className="flex items-start gap-2">
          <div className="mt-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900/90 border border-slate-700/80">
            <Sparkles className="h-3 w-3 text-sky-300" aria-hidden="true" />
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
