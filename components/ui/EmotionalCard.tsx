// components/ui/EmotionalCard.tsx
'use client';

import React, { memo, useMemo } from 'react';
import { AnimatePresence } from 'framer-motion';
import { cn } from '@/utils/cn';
import type { EmotionalState } from '@/types/emotional';
import {
  Heart,
  Brain,
  Activity,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  LucideIcon
} from 'lucide-react';

/**
 * Card that shows emotional + cognitive state in a compact, friendly way.
 * This is used across multiple agents, so it needs to be robust and generic.
 */

interface EmotionalCardProps {
  state: EmotionalState;
  title?: string;
  subtitle?: string;
  className?: string;
  dense?: boolean;
}

type ToneKey = 'CALM' | 'FOCUSED' | 'STRESSED' | 'TIRED' | 'OVERWHELMED';

interface ToneConfig {
  label: string;
  description: string;
  icon: LucideIcon;
  badgeClass: string;
  ringClass: string;
  bgClass: string;
}

const TONE_CONFIG: Record<ToneKey, ToneConfig> = {
  CALM: {
    label: 'Calm & steady',
    description: 'Your emotional load looks balanced and manageable.',
    icon: Heart,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    ringClass: 'ring-emerald-300',
    bgClass: 'bg-emerald-50/40'
  },
  FOCUSED: {
    label: 'Focused',
    description: 'You seem engaged and able to handle more detail.',
    icon: Brain,
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
    ringClass: 'ring-blue-300',
    bgClass: 'bg-blue-50/40'
  },
  STRESSED: {
    label: 'Stressed',
    description: 'You might be under pressure. We’ll keep things gentle.',
    icon: AlertTriangle,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    ringClass: 'ring-amber-300',
    bgClass: 'bg-amber-50/40'
  },
  TIRED: {
    label: 'Tired',
    description: 'You may be low on energy. Shorter, simpler content helps.',
    icon: Activity,
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
    ringClass: 'ring-violet-300',
    bgClass: 'bg-violet-50/40'
  },
  OVERWHELMED: {
    label: 'Overwhelmed',
    description: 'You might be close to overload. We’ll slow things down.',
    icon: ShieldCheck,
    badgeClass: 'bg-red-50 text-red-800 border-red-200',
    ringClass: 'ring-red-300',
    bgClass: 'bg-red-50/40'
  }
};

function getToneKey(state: EmotionalState): ToneKey {
  const {
    trust,
    stressLevel,
    fatigueLevel,
    overwhelmLevel,
    moodLabel
  } = state;

  const loadScore = (state.stressLevel + state.fatigueLevel + state.overwhelmLevel) / 3;

  if (loadScore > 0.85 || stressLevel > 0.9) return 'OVERWHELMED';
  if (loadScore > 0.7) return 'STRESSED';
  if (fatigueLevel > 0.7) return 'TIRED';
  if (trust > 0.6 && loadScore < 0.4) return 'CALM';
  if (moodLabel && /focus|engaged|ready/i.test(moodLabel)) return 'FOCUSED';

  return loadScore > 0.6 ? 'STRESSED' : 'CALM';
}

const EmotionalCardBase = ({
  state,
  title,
  subtitle,
  className,
  dense = false
}: EmotionalCardProps) => {
  const toneKey = useMemo(() => getToneKey(state), [state]);
  const tone = TONE_CONFIG[toneKey];

  const {
    moodLabel,
    stressLevel,
    fatigueLevel,
    overwhelmLevel,
    trust
  } = state;

  const loadScore = useMemo(() => {
    const core = (stressLevel + fatigueLevel + overwhelmLevel) / 3;
    return Math.min(1, Math.max(0, core));
  }, [stressLevel, fatigueLevel, overwhelmLevel]);

  const titleText = title ?? 'Emotional climate check';
  const subtitleText =
    subtitle ??
    'We use this to gently adapt how much information we show you at once.';

  const Icon = tone.icon;

  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-2xl border border-slate-200',
        'bg-white/80 shadow-sm backdrop-blur-sm',
        'transition-all duration-300',
        tone.bgClass,
        !dense && 'p-4 sm:p-5',
        dense && 'p-3',
        className
      )}
      data-soulprint="safe"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-xl border bg-white shadow-sm',
              tone.badgeClass
            )}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Emotional load
            </p>
            <h3 className="text-base font-semibold text-slate-900">
              {titleText}
            </h3>
            <p className="text-xs text-slate-600">{subtitleText}</p>
          </div>
        </div>

        <div className="hidden text-right text-xs text-slate-500 sm:block">
          {moodLabel && (
            <p className="font-medium text-slate-700">
              Mood: <span className="capitalize">{moodLabel}</span>
            </p>
          )}
          <p>Trust: {Math.round(trust * 100)}%</p>
          <p>Load: {Math.round(loadScore * 100)}%</p>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="space-y-1">
          <p className="text-[0.7rem] text-slate-500">Stress</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={cn(
                'h-full rounded-full bg-amber-400 transition-all',
                stressLevel > 0.85 && 'bg-red-500'
              )}
              style={{ width: `${Math.round(stressLevel * 100)}%` }}
            />
          </div>
          <p className="text-[0.7rem] text-slate-600">
            {Math.round(stressLevel * 100)}%
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[0.7rem] text-slate-500">Fatigue</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-400 transition-all"
              style={{ width: `${Math.round(fatigueLevel * 100)}%` }}
            />
          </div>
          <p className="text-[0.7rem] text-slate-600">
            {Math.round(fatigueLevel * 100)}%
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[0.7rem] text-slate-500">Overwhelm</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-rose-400 transition-all"
              style={{ width: `${Math.round(overwhelmLevel * 100)}%` }}
            />
          </div>
          <p className="text-[0.7rem] text-slate-600">
            {Math.round(overwhelmLevel * 100)}%
          </p>
        </div>

        <div className="space-y-1">
          <p className="text-[0.7rem] text-slate-500">Trust</p>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${Math.round(trust * 100)}%` }}
            />
          </div>
          <p className="text-[0.7rem] text-slate-600">
            {Math.round(trust * 100)}%
          </p>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center rounded-full border px-2 py-1 text-[0.7rem] font-medium',
            tone.badgeClass
          )}
        >
          <span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-current" />
          {tone.label}
        </span>
        <span className="text-[0.7rem] text-slate-500">
          {tone.description}
        </span>
      </div>

      <AnimatePresence mode="wait">{/* baseCard wrapper if needed */}</AnimatePresence>
    </div>
  );
};

const EmotionalCard = memo(EmotionalCardBase);
EmotionalCard.displayName = 'EmotionalCard';

export default EmotionalCard;
