// components/He@l/HealMonitor.tsx
'use client';

import React, { memo, useMemo } from 'react';
import { HeartPulse, Brain, Activity, AlertTriangle, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import type { EmotionalState } from '@/types/emotional';

export interface HealMonitorProps {
  emotionalState?: EmotionalState;
  className?: string;
  compact?: boolean;
}

/**
 * Central emotional "vitals" monitor used across Quantum
 * Heal flows. Think of this as a fused emotional ECG +
 * cognitive load + safety gauge.
 */
export const HealMonitor: React.FC<HealMonitorProps> = memo(
  ({ emotionalState, compact = false, className }) => {
    const state = emotionalState ?? {
      intensity: 0.5,
      coherence: 0.6,
      trust: 0.7,
      stressLevel: 0.4,
      fatigueLevel: 0.3,
      overwhelmLevel: 0.3,
      moodLabel: 'steady',
      tags: ['baseline']
    };

    const {
      intensity,
      coherence,
      trust,
      stressLevel,
      fatigueLevel,
      overwhelmLevel,
      moodLabel
    } = state;

    const loadScore = useMemo(() => {
      const core = (stressLevel + fatigueLevel + overwhelmLevel) / 3;
      return Math.min(1, Math.max(0, core));
    }, [stressLevel, fatigueLevel, overwhelmLevel]);

    const status = useMemo(() => {
      if (loadScore > 0.8 || stressLevel > 0.85) {
        return {
          label: 'Critical',
          tone: 'text-rose-300',
          bg: 'bg-rose-500/10',
          border: 'border-rose-500/40',
          icon: AlertTriangle
        };
      }

      if (loadScore > 0.6 || stressLevel > 0.7) {
        return {
          label: 'High',
          tone: 'text-amber-200',
          bg: 'bg-amber-500/10',
          border: 'border-amber-500/40',
          icon: Activity
        };
      }

      if (loadScore < 0.35 && coherence > 0.65 && trust > 0.6) {
        return {
          label: 'Stable',
          tone: 'text-emerald-200',
          bg: 'bg-emerald-500/10',
          border: 'border-emerald-500/40',
          icon: ShieldCheck
        };
      }

      return {
        label: 'Watchful',
        tone: 'text-sky-200',
        bg: 'bg-sky-500/10',
        border: 'border-sky-500/40',
        icon: Activity
      };
    }, [loadScore, stressLevel, coherence, trust]);

    const StatusIcon = status.icon;

    const metricBar = (label: string, value: number, accent: string) => (
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-[10px] text-slate-300/85">
          <span>{label}</span>
          <span className="tabular-nums text-slate-300/70">
            {Math.round(value * 100)}%
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-900/80 overflow-hidden">
          <div
            className={cn('h-full rounded-full transition-all duration-500', accent)}
            style={{ width: `${Math.round(15 + value * 80)}%` }}
          />
        </div>
      </div>
    );

    return (
      <div
        className={cn(
          'relative overflow-hidden rounded-xl border bg-slate-950/90',
          'backdrop-blur-xl shadow-[0_0_35px_rgba(15,23,42,0.9)]',
          'border-slate-800/80',
          status.border,
          className
        )}
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),transparent_55%),radial-gradient(circle_at_bottom,_rgba(15,23,42,0.95),transparent_55%)]" />

        <div className="relative z-10 p-3 sm:p-3.5 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div
                className={cn(
                  'flex h-7 w-7 items-center justify-center rounded-lg border',
                  'bg-slate-950/90 border-slate-800/80 shadow-inner'
                )}
              >
                <HeartPulse className="h-3.5 w-3.5 text-rose-300" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-100/90">
                    Heal Monitor
                  </span>
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 rounded-full px-1.5 py-0.5',
                      'border text-[9px] font-medium',
                      status.bg,
                      status.tone,
                      status.border
                    )}
                  >
                    <StatusIcon className="h-2.75 w-2.75" />
                    {status.label}
                  </span>
                </div>
                <span className="text-[10px] text-slate-300/80">
                  Mood: {moodLabel ?? 'unknown'}
                </span>
              </div>
            </div>

            {!compact && (
              <div className="hidden sm:flex items-center gap-1.5 rounded-full bg-slate-950/80 px-2 py-0.5 border border-slate-800/80">
                <Brain className="h-3 w-3 text-sky-300" />
                <span className="text-[10px] text-slate-300/80">
                  load {Math.round(loadScore * 100)}%
                </span>
              </div>
            )}
          </div>

          <div className={cn('grid gap-2.5', compact ? 'grid-cols-2' : 'grid-cols-3')}>
            {metricBar('Emotional intensity', intensity, 'bg-rose-400/80')}
            {metricBar('Coherence', coherence, 'bg-emerald-400/80')}
            {metricBar('Trust / safety', trust, 'bg-sky-400/80')}
          </div>

          {!compact && (
            <div className="mt-0.5 grid grid-cols-3 gap-1.5 text-[10px] text-slate-300/80">
              <div className="flex items-center gap-1.5">
                <Activity className="h-3 w-3 text-amber-300/90" />
                <span>Stress {Math.round(stressLevel * 100)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-emerald-300/90" />
                <span>Fatigue {Math.round(fatigueLevel * 100)}%</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HeartPulse className="h-3 w-3 text-rose-300/90" />
                <span>Overwhelm {Math.round(overwhelmLevel * 100)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
);

HealMonitor.displayName = 'HealMonitor';

export default HealMonitor;
