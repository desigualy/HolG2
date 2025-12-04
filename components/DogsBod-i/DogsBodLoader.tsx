'use client';

import React, { memo, useEffect, useRef, useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Loader2,
  Activity,
  Cog,
  Brain,
  Cpu,
  Zap,
  ShieldCheck,
  Cloud,
  Network,
  Server
} from 'lucide-react';
import EmotionalWrapper from '@/components/EmotionalWrapper';
import { useNeurodiversity } from '@/context/NeurodiversityContext';
import type { EmotionalState } from '@/types/emotional';
import { cn } from '@/utils/cn';

interface DogsBodLoaderProps {
  task?: string;
  emotionalState?: EmotionalState;
  showNetworkStatus?: boolean;
  showSystemStatus?: boolean;
  className?: string;
}

const TASK_PHASES = [
  'Gathering scattered pieces...',
  'Checking emotional weather...',
  'Syncing with agents...',
  'Stabilising resonance field...',
  'Wrapping up loose threads...',
  'Verifying integrity...',
  'Preparing output...'
];

const SYSTEM_STATUS = [
  { icon: Server, label: 'Core', status: 'Stable' },
  { icon: Network, label: 'Mesh', status: 'Connected' },
  { icon: Cloud, label: 'Cloud', status: 'Linked' },
  { icon: ShieldCheck, label: 'Security', status: 'Clean' }
];

const DogsBodLoaderInner: React.FC<DogsBodLoaderProps> = ({
  task,
  emotionalState,
  showNetworkStatus = true,
  showSystemStatus = true,
  className
}) => {
  const { profile } = useNeurodiversity();
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [pulseActive, setPulseActive] = useState(false);
  const phaseIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const effectiveTask = task || 'Coordinating background tasks...';

  const startPhaseCycle = useCallback(() => {
    if (phaseIntervalRef.current) {
      clearInterval(phaseIntervalRef.current);
    }

    phaseIntervalRef.current = setInterval(() => {
      setPhaseIndex(prev => (prev + 1) % TASK_PHASES.length);
    }, 2600);
  }, []);

  useEffect(() => {
    startPhaseCycle();
    setPulseActive(true);

    return () => {
      if (phaseIntervalRef.current) {
        clearInterval(phaseIntervalRef.current);
      }
    };
  }, [startPhaseCycle]);

  const currentPhase = TASK_PHASES[phaseIndex];

  const intensity = emotionalState?.intensity ?? 0.4;
  const coherence = emotionalState?.coherence ?? 0.6;
  const trust = emotionalState?.trust ?? 0.7;

  const getColorFromState = () => {
    if (!emotionalState) return 'from-sky-500/70 via-emerald-500/60 to-sky-400/60';

    if (emotionalState.stressLevel > 0.7) {
      return 'from-amber-500/70 via-rose-500/60 to-amber-400/60';
    }

    if (coherence > 0.7 && trust > 0.7) {
      return 'from-emerald-500/80 via-sky-500/70 to-emerald-400/60';
    }

    if (intensity < 0.4) {
      return 'from-slate-500/70 via-sky-500/60 to-slate-400/60';
    }

    return 'from-sky-500/70 via-violet-500/60 to-sky-400/60';
  };

  const getBorderFromState = () => {
    if (!emotionalState) return 'border-sky-500/60';

    if (emotionalState.stressLevel > 0.7) {
      return 'border-amber-400/70';
    }

    if (coherence > 0.7 && trust > 0.7) {
      return 'border-emerald-400/70';
    }

    return 'border-sky-400/70';
  };

  const getGlowFromState = () => {
    if (!emotionalState) return 'shadow-[0_0_40px_rgba(56,189,248,0.4)]';

    if (emotionalState.stressLevel > 0.7) {
      return 'shadow-[0_0_45px_rgba(251,191,36,0.5)]';
    }

    if (coherence > 0.7 && trust > 0.7) {
      return 'shadow-[0_0_45px_rgba(16,185,129,0.5)]';
    }

    return 'shadow-[0_0_45px_rgba(56,189,248,0.45)]';
  };

  const neuroHints: string[] = [];
  if (profile?.prefersMinimalMotion) {
    neuroHints.push('reduced motion');
  }
  if (profile?.prefersHighContrast) {
    neuroHints.push('high contrast');
  }
  if (profile?.processingStyle === 'linear') {
    neuroHints.push('linear pacing');
  }

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border bg-slate-950/80',
        'border-slate-800/80 backdrop-blur-xl',
        'shadow-[0_0_40px_rgba(15,23,42,0.9)]',
        'transition-all duration-500',
        getBorderFromState(),
        getGlowFromState(),
        className
      )}
    >
      <div
        className={cn(
          'pointer-events-none absolute inset-0',
          'bg-gradient-to-br opacity-80',
          getColorFromState()
        )}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.08),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(15,23,42,0.95),_transparent_55%)]" />

      <div className="relative z-10 p-4 sm:p-5 md:p-6 flex flex-col gap-4 sm:gap-5 md:gap-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={cn(
                'relative flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl',
                'bg-slate-950/80 border border-slate-800/70 shadow-inner'
              )}
            >
              <div className="absolute inset-0 rounded-xl bg-[radial-gradient(circle_at_30%_0,_rgba(56,189,248,0.3),transparent_60%)]" />

              <motion.div
                animate={{
                  rotate: pulseActive ? [0, 360] : 0
                }}
                transition={{
                  duration: 5,
                  repeat: Infinity,
                  ease: 'linear'
                }}
                className="absolute inset-1 rounded-lg border border-sky-500/30"
              />

              <motion.div
                animate={{
                  scale: pulseActive ? [1, 1.15, 1] : 1,
                  opacity: pulseActive ? [0.6, 1, 0.6] : 0.8
                }}
                transition={{
                  duration: 2.4,
                  repeat: Infinity,
                  ease: 'easeInOut'
                }}
                className="flex items-center justify-center"
              >
                <Loader2 className="h-4 w-4 text-sky-400" />
              </motion.div>
            </div>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-sky-200/90">
                  DogsBod-i
                </span>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-medium text-sky-100 border border-sky-500/30">
                  Background Loader
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-100/80">
                {effectiveTask}
              </p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-slate-900/70 px-2 py-1 border border-slate-700/70">
              <Brain className="h-3 w-3 text-sky-300" />
              <span className="text-[10px] text-slate-100/80">
                {coherence > 0.75
                  ? 'High coherence'
                  : coherence > 0.5
                  ? 'Stable coherence'
                  : 'Calibrating coherence'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.3fr_minmax(0,1fr)] gap-4 sm:gap-5 md:gap-6 items-stretch">
          <div className="flex flex-col gap-3 sm:gap-4">
            <div className="relative overflow-hidden rounded-xl border border-slate-800/80 bg-slate-950/80 shadow-inner">
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.12),transparent_55%)]" />

              <div className="relative z-10 flex flex-col gap-2.5 p-3 sm:p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5 text-sky-300" />
                    <span className="text-xs font-medium text-slate-100/90">
                      Task Progress
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-300/75">
                    {currentPhase}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1 rounded-lg bg-slate-900/70 p-2 border border-sky-900/40">
                    <div className="flex items-center gap-1.5">
                      <Cpu className="h-3 w-3 text-sky-300" />
                      <span className="text-[10px] text-slate-200/85">
                        Load
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-sky-400 via-sky-300 to-emerald-300"
                        initial={{ width: '10%' }}
                        animate={{
                          width: `${40 + intensity * 50}%`
                        }}
                        transition={{ duration: 1.6, ease: 'easeInOut' }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400/80">
                      Background compute
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 rounded-lg bg-slate-900/70 p-2 border border-emerald-900/40">
                    <div className="flex items-center gap-1.5">
                      <Zap className="h-3 w-3 text-emerald-300" />
                      <span className="text-[10px] text-slate-200/85">
                        Coherence
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 via-sky-300 to-emerald-300"
                        initial={{ width: '20%' }}
                        animate={{
                          width: `${35 + coherence * 55}%`
                        }}
                        transition={{ duration: 1.6, ease: 'easeInOut' }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400/80">
                      Emotional alignment
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 rounded-lg bg-slate-900/70 p-2 border border-violet-900/40">
                    <div className="flex items-center gap-1.5">
                      <ShieldCheck className="h-3 w-3 text-violet-300" />
                      <span className="text-[10px] text-slate-200/85">
                        Trust
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-800/80 overflow-hidden">
                      <motion.div
                        className="h-full rounded-full bg-gradient-to-r from-violet-400 via-sky-300 to-emerald-300"
                        initial={{ width: '25%' }}
                        animate={{
                          width: `${30 + trust * 60}%`
                        }}
                        transition={{ duration: 1.6, ease: 'easeInOut' }}
                      />
                    </div>
                    <span className="text-[10px] text-slate-400/80">
                      Safety & reliability
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-1.5">
                    <Cog className="h-3 w-3 text-slate-300" />
                    <span className="text-[10px] text-slate-300/80">
                      DogsBod-i is tidying background context so the main agents
                      can stay sharp.
                    </span>
                  </div>
                  {neuroHints.length > 0 && (
                    <div className="hidden sm:flex items-center gap-1">
                      <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[9px] text-slate-300/80 border border-slate-700/70">
                        respecting {neuroHints.join(', ')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {showNetworkStatus && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SYSTEM_STATUS.map((s, idx) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 * idx }}
                    className="flex flex-col gap-1 rounded-lg bg-slate-950/70 border border-slate-800/80 px-2.5 py-2"
                  >
                    <div className="flex items-center gap-1.5">
                      <s.icon className="h-3 w-3 text-sky-300" />
                      <span className="text-[10px] text-slate-200/85">
                        {s.label}
                      </span>
                    </div>
                    <span className="text-[10px] text-emerald-300/85">
                      {s.status}
                    </span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {showSystemStatus && (
            <div className="flex flex-col gap-3 rounded-xl bg-slate-950/85 border border-slate-800/80 p-3 sm:p-4 shadow-inner">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-slate-900/80 border border-slate-700/80">
                  <Brain className="h-3.5 w-3.5 text-sky-300" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-medium text-slate-100/90">
                    Emotional Telemetry
                  </span>
                  <span className="text-[10px] text-slate-400/80">
                    DogsBod-i tracks feelings, not just logs.
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-[11px] text-slate-200/85">
                <p>
                  •{' '}
                  <span className="font-medium text-sky-100">
                    Sanding rough edges:
                  </span>{' '}
                  consolidating noisy context, incomplete threads and low-signal
                  details so your main agents stay focused.
                </p>
                <p>
                  •{' '}
                  <span className="font-medium text-sky-100">
                    Emotional housekeeping:
                  </span>{' '}
                  smoothing spikes in stress, confusion or frustration in the
                  system log before they reach the front-end.
                </p>
                <p>
                  •{' '}
                  <span className="font-medium text-sky-100">
                    Mesh whispering:
                  </span>{' '}
                  quietly making sure all the right agents are aware of the
                  right things at the right time.
                </p>
              </div>

              {emotionalState && (
                <div className="mt-1 rounded-lg bg-slate-900/80 border border-slate-700/80 p-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-slate-100/90">
                      Current emotional snapshot
                    </span>
                    <span className="text-[10px] text-slate-400/85">
                      intensity {Math.round(intensity * 100)} · coherence{' '}
                      {Math.round(coherence * 100)} · trust{' '}
                      {Math.round(trust * 100)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex gap-1.5">
                    <span className="inline-flex items-center rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] text-sky-100 border border-slate-700/80">
                      {emotionalState.moodLabel || 'steady'}
                    </span>
                    {emotionalState.tags?.slice(0, 2).map((tag: string) => (
                      <span
                        key={tag}
                        className="inline-flex items-center rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] text-slate-200 border border-slate-700/80"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const DogsBodLoader = memo(DogsBodLoaderInner);

// cast EmotionalWrapper to any so we can pass scope/feature
const EmotionalWrapperAny = EmotionalWrapper as any;

export default function DogsBodLoaderWithEmotionalWrapper(
  props: DogsBodLoaderProps
) {
  return (
    <EmotionalWrapperAny scope="system" feature="DogsBodLoader">
      <DogsBodLoader {...props} />
    </EmotionalWrapperAny>
  );
}
