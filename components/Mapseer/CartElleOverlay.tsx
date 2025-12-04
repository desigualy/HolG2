'use client';

// components/Mapseer/CartElleOverlay.tsx
import React, { memo, useMemo } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils/cn';
import type { EmotionalState } from '@/types/emotional';
import EmotionalWrapper from '@/components/EmotionalWrapper';
import {
  MapPin,
  Heart,
  Brain,
  Sparkles,
  Waves,
  Coffee,
  LucideIcon,
  Smile,
  Route,
  Activity,
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faWheelchair,
  faPersonWalkingWithCane,
  faBrain,
  faFaceLaughBeam,
} from '@fortawesome/free-solid-svg-icons';

export interface CartElleOverlayProps {
  emotionalState?: EmotionalState;
  className?: string;
  variant?: 'subtle' | 'full';
  compact?: boolean;
}

type VibeKey = 'calm' | 'excited' | 'overwhelmed' | 'neutral' | 'sensitive';

interface VibeConfig {
  key: VibeKey;
  label: string;
  description: string;
  gradient: string;
  border: string;
  glow: string;
  icon: LucideIcon | 'wheelchair' | 'cane' | 'brain' | 'joy';
}

const CartElleOverlayInner: React.FC<CartElleOverlayProps> = ({
  emotionalState,
  className,
  variant = 'full',
  compact = false,
}) => {
  const state = emotionalState ?? {
    intensity: 0.45,
    coherence: 0.6,
    trust: 0.7,
    stressLevel: 0.35,
    fatigueLevel: 0.25,
    overwhelmLevel: 0.3,
    sensoryLoad: 0.3,
    moodLabel: 'steady',
    tags: ['baseline'],
  };

  const {
    intensity,
    coherence,
    trust,
    stressLevel,
    fatigueLevel,
    overwhelmLevel,
    sensoryLoad,
    moodLabel,
  } = state;

  const vibe: VibeConfig = useMemo(() => {
    if (sensoryLoad !== undefined && sensoryLoad > 0.7) {
      return {
        key: 'sensitive',
        label: 'Sensory-sensitive routing',
        description:
          'Cart-Elle is quietly dimming, softening and simplifying your route to prevent overload.',
        gradient: 'from-violet-500/80 via-sky-500/70 to-emerald-400/80',
        border: 'border-violet-400/70',
        glow: 'shadow-[0_0_45px_rgba(139,92,246,0.65)]',
        icon: Waves,
      };
    }

    if (overwhelmLevel > 0.65 || stressLevel > 0.65) {
      return {
        key: 'overwhelmed',
        label: 'Overwhelm protection',
        description:
          'Cart-Elle is trimming back complexity, tightening transfers and adding more breathing space.',
        gradient: 'from-amber-500/85 via-rose-500/75 to-amber-400/80',
        border: 'border-amber-400/75',
        glow: 'shadow-[0_0_48px_rgba(251,191,36,0.7)]',
        icon: Activity,
      };
    }

    if (intensity > 0.7 && coherence > 0.6) {
      return {
        key: 'excited',
        label: 'High energy route shaping',
        description:
          'Cart-Elle is leaning into fun detours, scenic routes and optional micro-adventures.',
        gradient: 'from-sky-500/85 via-emerald-500/80 to-cyan-400/85',
        border: 'border-sky-400/75',
        glow: 'shadow-[0_0_52px_rgba(56,189,248,0.8)]',
        icon: Sparkles,
      };
    }

    if (coherence > 0.7 && trust > 0.7 && intensity < 0.55) {
      return {
        key: 'calm',
        label: 'Calm-first routing',
        description:
          'Cart-Elle is prioritising predictable legs, clear signage and low-friction transfers.',
        gradient: 'from-emerald-500/80 via-sky-500/75 to-emerald-400/80',
        border: 'border-emerald-400/75',
        glow: 'shadow-[0_0_48px_rgba(16,185,129,0.75)]',
        icon: Heart,
      };
    }

    return {
      key: 'neutral',
      label: 'Balanced routing',
      description:
        'Cart-Elle is holding a neutral route, ready to lean calmer or more adventurous if needed.',
      gradient: 'from-slate-500/80 via-sky-500/70 to-slate-400/80',
      border: 'border-slate-400/70',
      glow: 'shadow-[0_0_40px_rgba(148,163,184,0.65)]',
      icon: Route,
    };
  }, [
    intensity,
    coherence,
    trust,
    stressLevel,
    fatigueLevel,
    overwhelmLevel,
    sensoryLoad,
  ]);

  const vibeIcon = (config: VibeConfig) => {
    if (config.icon === 'wheelchair') {
      return (
        <FontAwesomeIcon
          icon={faWheelchair}
          className="h-4 w-4 text-sky-200"
        />
      );
    }
    if (config.icon === 'cane') {
      return (
        <FontAwesomeIcon
          icon={faPersonWalkingWithCane}
          className="h-4 w-4 text-sky-200"
        />
      );
    }
    if (config.icon === 'brain') {
      return (
        <FontAwesomeIcon icon={faBrain} className="h-4 w-4 text-sky-200" />
      );
    }
    if (config.icon === 'joy') {
      return (
        <FontAwesomeIcon
          icon={faFaceLaughBeam}
          className="h-4 w-4 text-amber-200"
        />
      );
    }

    const Icon = config.icon as LucideIcon;
    return <Icon className="h-4 w-4 text-sky-200" />;
  };

  if (variant === 'subtle') {
    return (
      <div
        className={cn(
          'pointer-events-none absolute inset-x-0 bottom-0 h-32',
          'bg-gradient-to-t from-slate-950/95 via-slate-950/75 to-transparent',
          'flex items-end justify-center',
        )}
      >
        <div
          className={cn(
            'mb-3 flex items-center gap-2 rounded-full border px-3 py-1.5',
            'bg-slate-950/80 border-slate-800/80 shadow-[0_0_35px_rgba(15,23,42,0.9)]',
          )}
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/80 border border-slate-700/80">
            {vibeIcon(vibe)}
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-100/90">
              Cart-Elle overlay
            </span>
            <span className="text-[10px] text-slate-300/80">{vibe.label}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 z-20 flex flex-col justify-end',
        className,
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/95 via-slate-950/80 via-50% to-transparent" />

      <div className="relative z-10 px-3 sm:px-4 pb-3 sm:pb-4 md:pb-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 120, damping: 18 }}
          className={cn(
            'mx-auto max-w-2xl overflow-hidden rounded-2xl border backdrop-blur-xl',
            'bg-slate-950/92 border-slate-800/85',
            'shadow-[0_0_45px_rgba(15,23,42,0.95)] md:shadow-[0_0_55px_rgba(15,23,42,0.98)]',
            vibe.border,
            vibe.glow,
          )}
        >
          <div className="relative">
            <div
              className={cn(
                'pointer-events-none absolute inset-0 bg-gradient-to-br opacity-90',
                vibe.gradient,
              )}
            />
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.1),transparent_55%),radial-gradient(circle_at_bottom,_rgba(15,23,42,0.98),transparent_55%)]" />

            <div className="relative z-10 p-3.5 sm:p-4 md:p-5 flex flex-col gap-3 sm:gap-3.5">
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-slate-950/85 border border-slate-900/80 shadow-inner">
                  {vibeIcon(vibe)}
                </div>
                <div className="flex flex-col">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-50/95">
                      Cart-Elle
                    </span>
                    <span className="rounded-full bg-slate-950/80 px-2 py-0.5 text-[10px] text-slate-50/95 border border-slate-800/80">
                      Emotional route overlay
                    </span>
                    <span className="rounded-full bg-slate-950/70 px-2 py-0.5 text-[9px] text-slate-100/80 border border-slate-800/80 hidden sm:inline-flex">
                      Mood: {moodLabel ?? 'unknown'}
                    </span>
                  </div>
                  <span className="text-[11px] sm:text-[11px] text-slate-100/90">
                    {vibe.label}
                  </span>
                </div>
              </div>

              <div
                className={cn(
                  'grid gap-2.5 sm:gap-3',
                  compact
                    ? 'grid-cols-1'
                    : 'grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]',
                )}
              >
                <div className="flex flex-col gap-2.5 sm:gap-3">
                  <p className="text-[11px] sm:text-[11px] text-slate-50/90">
                    {vibe.description}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex flex-col gap-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 px-2.5 py-2.5 shadow-inner">
                      <div className="flex items-center gap-1.5">
                        <Brain className="h-3.5 w-3.5 text-sky-200/95" />
                        <span className="text-[10px] font-medium text-slate-50/95">
                          Mind load
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-900/90 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-sky-300 via-sky-200 to-emerald-200"
                          style={{
                            width: `${
                              20 +
                              Math.round(
                                ((stressLevel + fatigueLevel) / 2) * 70,
                              )
                            }%`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-200/85">
                        Stress {Math.round(stressLevel * 100)}% · fatigue{' '}
                        {Math.round(fatigueLevel * 100)}%
                      </span>
                    </div>

                    <div className="flex flex-col gap-1.5 rounded-lg bg-slate-950/80 border border-slate-800/80 px-2.5 py-2.5 shadow-inner">
                      <div className="flex items-center gap-1.5">
                        <Smile className="h-3.5 w-3.5 text-emerald-200/95" />
                        <span className="text-[10px] font-medium text-slate-50/95">
                          Emotional rails
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-900/90 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-sky-200 to-emerald-200"
                          style={{
                            width: `${20 + Math.round(coherence * 70)}%`,
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-200/85">
                        Coherence {Math.round(coherence * 100)}% · trust{' '}
                        {Math.round(trust * 100)}%
                      </span>
                    </div>
                  </div>
                </div>

                {!compact && (
                  <div className="flex flex-col gap-2.5 rounded-lg bg-slate-950/80 border border-slate-800/80 px-2.5 py-2.5 shadow-inner">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-sky-200/95" />
                      <span className="text-[10px] font-medium text-slate-50/95">
                        Route adjustments Cart-Elle is making
                      </span>
                    </div>
                    <ul className="space-y-1.5 text-[10px] text-slate-100/90">
                      {vibe.key === 'sensitive' && (
                        <>
                          <li>
                            • Preferring well-lit, quieter paths with fewer hard
                            transitions.
                          </li>
                          <li>
                            • Prioritising clear signage, step-free access and
                            avoid sensory spikes.
                          </li>
                          <li>
                            • Adding gentle pause points for decompressing
                            between segments.
                          </li>
                        </>
                      )}
                      {vibe.key === 'overwhelmed' && (
                        <>
                          <li>
                            • Reducing transfers and consolidating fragmented
                            route segments.
                          </li>
                          <li>
                            • Tightening timing slack and avoiding uncertain or
                            chaotic interchanges.
                          </li>
                          <li>
                            • Steering away from known hot-spots for stress or
                            confusion.
                          </li>
                        </>
                      )}
                      {vibe.key === 'excited' && (
                        <>
                          <li>
                            • Surfacing optional scenic detours and
                            micro-adventures.
                          </li>
                          <li>
                            • Loosening time constraints where safe to allow for
                            exploration.
                          </li>
                          <li>
                            • Highlighting routes that match your current energy
                            level.
                          </li>
                        </>
                      )}
                      {vibe.key === 'calm' && (
                        <>
                          <li>
                            • Preferring stable, familiar-feeling patterns in
                            route structure.
                          </li>
                          <li>
                            • Avoiding sharp context shifts (e.g. quiet →
                            extremely busy → quiet).
                          </li>
                          <li>
                            • Keeping your journey emotionally predictable and
                            grounded.
                          </li>
                        </>
                      )}
                      {vibe.key === 'neutral' && (
                        <>
                          <li>
                            • Holding a balanced route without heavy bias toward
                            any extreme.
                          </li>
                          <li>
                            • Watching for signals to shift toward calmer or
                            more adventurous paths.
                          </li>
                          <li>
                            • Keeping options open without flooding you with
                            choices.
                          </li>
                        </>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full bg-slate-950/80 px-2 py-0.5 text-[9px] text-slate-200/85 border border-slate-800/80 inline-flex items-center gap-1.5">
                    <Coffee className="h-3 w-3 text-amber-200/90" />
                    Cart-Elle will always choose your emotional safety over
                    shaving 2 minutes.
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-slate-200/85">
                  <span className="rounded-full bg-slate-950/80 px-1.5 py-0.5 border border-slate-800/80 flex items-center gap-1">
                    <Brain className="h-3 w-3 text-sky-200/90" />
                    <span>
                      intensity {Math.round(intensity * 100)} · sensory{' '}
                      {sensoryLoad !== undefined
                        ? Math.round(sensoryLoad * 100)
                        : 0}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const CartElleOverlayWrapped: React.FC<CartElleOverlayProps> = (props) => {
  return (
    <EmotionalWrapper>
      <CartElleOverlayInner {...props} />
    </EmotionalWrapper>
  );
};

export default memo(CartElleOverlayWrapped);
