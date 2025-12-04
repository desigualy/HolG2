// components/accessibility/FontAdjuster.tsx
'use client';

import React, { useEffect, useState } from 'react';

// Local cn() helper — replaces missing export from "@/lib/utils"
function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(' ');
}

import { Button } from '@/components/ui/button';

type PresetId = 'default' | 'dyslexia' | 'low-vision' | 'adhd';

interface FontPreset {
  id: PresetId;
  name: string;
  size: number;      // percentage
  spacing: number;   // em
  lineHeight: number;
  contrast: number;
}

const PRESETS: FontPreset[] = [
  {
    id: 'default',
    name: 'Calm Default',
    size: 100,
    spacing: 0.0,
    lineHeight: 1.5,
    contrast: 1.0,
  },
  {
    id: 'dyslexia',
    name: 'Dyslexia Optimized',
    size: 110,
    spacing: 0.05,
    lineHeight: 1.8,
    contrast: 1.1,
  },
  {
    id: 'low-vision',
    name: 'Low Vision',
    size: 130,
    spacing: 0.10,
    lineHeight: 2.0,
    contrast: 1.2,
  },
  {
    id: 'adhd',
    name: 'ADHD Focus',
    size: 90,
    spacing: -0.02,
    lineHeight: 1.5,
    contrast: 0.9,
  },
];

const STORAGE_KEY = 'fontAdjusterPreset';

export interface FontAdjusterProps {
  className?: string;
}

export const FontAdjuster: React.FC<FontAdjusterProps> = ({ className }) => {
  const [presetId, setPresetId] = useState<PresetId>('default');

  // Load preset on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const stored = window.localStorage.getItem(STORAGE_KEY) as
      | PresetId
      | null;

    if (stored && PRESETS.some((p) => p.id === stored)) {
      setPresetId(stored);
    }
  }, []);

  // Apply preset globally
  useEffect(() => {
    if (typeof document === 'undefined') return;

    const preset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];
    const root = document.documentElement;

    root.style.setProperty('--hd-font-scale', `${preset.size}%`);
    root.style.setProperty('--hd-letter-spacing', `${preset.spacing}em`);
    root.style.setProperty('--hd-line-height', `${preset.lineHeight}`);
    root.style.setProperty('--hd-contrast', `${preset.contrast}`);

    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, preset.id);
    }
  }, [presetId]);

  const current = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0];

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-mist-300 p-4 shadow-sm space-y-3',
        className,
      )}
      aria-label="Font and spacing adjustments"
    >
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-900">
          Reading comfort
        </p>
        <span className="text-xs text-slate-500">
          {current.name}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map((preset) => (
          <Button
            key={preset.id}
            type="button"
            size="sm"
            variant={preset.id === presetId ? 'default' : 'outline'}
            onClick={() => setPresetId(preset.id)}
          >
            {preset.name}
          </Button>
        ))}
      </div>

      <p className="text-[11px] text-slate-500">
        Changes apply to all text on this site and are stored only on this
        device.
      </p>
    </div>
  );
};

export default FontAdjuster;
