// components/voice/VoiceVisualizer.tsx
'use client';

import React, { useEffect, useState } from 'react';
import { useVoiceProcessing } from '@/hooks/voice/useVoiceProcessing';

export interface VoiceVisualizerProps {
  /** Force active/inactive state; defaults to hook’s isListening if available */
  isActive?: boolean;
  /** Number of bars to render */
  bars?: number;
  /** Extra class names */
  className?: string;
}

type VoiceProcessingLike = {
  isListening?: boolean;
};

/**
 * Lightweight bar visualizer that reacts to listening state.
 * No context, no side-effects beyond a tiny animation loop.
 */
export function VoiceVisualizer({
  isActive,
  bars = 20,
  className,
}: VoiceVisualizerProps) {
  const voice = useVoiceProcessing() as VoiceProcessingLike;
  const hookListening = Boolean(voice?.isListening);

  const listening = typeof isActive === 'boolean' ? isActive : hookListening;

  const [heights, setHeights] = useState<number[]>(
    () => Array.from({ length: bars }, () => 8)
  );

  useEffect(() => {
    if (!listening) {
      setHeights(Array.from({ length: bars }, () => 4));
      return;
    }

    let timer: number | undefined;

    const tick = () => {
      setHeights((prev) =>
        prev.map((value) => {
          const delta = (Math.random() - 0.5) * 12;
          const next = value + delta;
          return Math.max(4, Math.min(36, next));
        })
      );

      timer = window.setTimeout(tick, 80);
    };

    tick();

    return () => {
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [listening, bars]);

  return (
    <div
      className={`flex h-12 items-end gap-[2px] overflow-hidden ${className ?? ''}`}
      aria-hidden="true"
    >
      {heights.map((height, index) => (
        <div
          key={index}
          className={`flex-1 rounded-sm bg-emerald-400/70 transition-all duration-75 ${
            listening ? 'opacity-100' : 'opacity-40'
          }`}
          style={{ height: `${height}px` }}
        />
      ))}
    </div>
  );
}

export default VoiceVisualizer;
