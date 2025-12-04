'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

export type AgentMood = 'idle' | 'thinking' | 'speaking' | 'listening' | 'alert';

export interface AgentAvatarProps {
  name: string;
  shortName?: string;
  mood?: AgentMood;
  color?: 'sky' | 'emerald' | 'violet' | 'amber' | 'slate';
  size?: 'sm' | 'md' | 'lg';
  showPulse?: boolean;
  className?: string;
  agentId?: string;
}

const moodConfig: Record<AgentMood, { label: string; dotColor: string }> = {
  idle: { label: 'Idle', dotColor: 'bg-slate-500' },
  thinking: { label: 'Thinking', dotColor: 'bg-sky-400' },
  speaking: { label: 'Speaking', dotColor: 'bg-emerald-400' },
  listening: { label: 'Listening', dotColor: 'bg-violet-400' },
  alert: { label: 'Alert', dotColor: 'bg-amber-400' }
};

const colorRing: Record<NonNullable<AgentAvatarProps['color']>, string> = {
  sky: 'from-sky-500/80 via-cyan-400/80 to-sky-300/80',
  emerald: 'from-emerald-500/80 via-teal-400/80 to-emerald-300/80',
  violet: 'from-violet-500/80 via-fuchsia-400/80 to-violet-300/80',
  amber: 'from-amber-500/80 via-orange-400/80 to-amber-300/80',
  slate: 'from-slate-500/80 via-slate-400/80 to-slate-300/80'
};

const sizeMap = {
  sm: {
    outer: 'h-10 w-10',
    inner: 'h-8 w-8',
    text: 'text-xs'
  },
  md: {
    outer: 'h-12 w-12',
    inner: 'h-10 w-10',
    text: 'text-sm'
  },
  lg: {
    outer: 'h-16 w-16',
    inner: 'h-14 w-14',
    text: 'text-base'
  }
};

export const AgentAvatar: React.FC<AgentAvatarProps> = ({
  name,
  shortName,
  mood = 'idle',
  color = 'sky',
  size = 'md',
  showPulse = true,
  className
}) => {
  const cfg = moodConfig[mood];
  const sz = sizeMap[size];
  const initials =
    shortName ||
    name
      .split(' ')
      .map(part => part[0]?.toUpperCase() ?? '')
      .join('')
      .slice(0, 2);

  return (
    <div className={cn('relative inline-flex items-center', className)}>
      {showPulse && mood !== 'idle' && (
        <motion.div
          className={cn(
            'absolute inset-0 rounded-full opacity-80 blur-md',
            'bg-gradient-to-br',
            colorRing[color]
          )}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.2, 0.45, 0.2] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          aria-hidden="true"
        />
      )}

      <div
        className={cn(
          'relative flex items-center justify-center rounded-full border border-slate-800 bg-slate-950/90 shadow-[0_0_25px_rgba(15,23,42,0.85)]',
          sz.outer
        )}
        aria-label={`${name} avatar, status: ${cfg.label}`}
      >
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-slate-900/90 border border-slate-700/80',
            'bg-[radial-gradient(circle_at_top,_rgba(255,255,255,0.14),transparent_55%)]',
            sz.inner
          )}
        >
          <span className={cn('font-semibold tracking-wide text-slate-50', sz.text)}>
            {initials}
          </span>
        </div>

        <div className="absolute -bottom-0.5 right-0.5 flex items-center gap-1">
          <span className="sr-only">{cfg.label}</span>
          <span
            className={cn(
              'inline-flex h-2.5 w-2.5 items-center justify-center rounded-full border border-slate-900',
              cfg.dotColor
            )}
          >
            {mood !== 'idle' && (
              <motion.span
                className="block h-1.5 w-1.5 rounded-full bg-white/80"
                initial={{ scale: 0.7, opacity: 0.6 }}
                animate={{ scale: [0.7, 1, 0.7], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AgentAvatar;
