// components/accessibility/VoiceToggle.tsx
'use client';

import React, { useState } from 'react';
import { Mic, MicOff } from 'lucide-react';

// Local cn helper – avoids relying on missing "@/lib/utils" export
function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(' ');
}

export interface VoiceToggleProps {
  className?: string;
}

export function VoiceToggle({ className }: VoiceToggleProps) {
  const [enabled, setEnabled] = useState(false);

  const label = enabled
    ? 'Disable voice assistance'
    : 'Enable voice assistance';

  const handleClick = () => {
    setEnabled((prev) => {
      const next = !prev;
      if (typeof document !== 'undefined') {
        document.documentElement.dataset.voiceMode = next ? 'on' : 'off';
      }
      return next;
    });
  };

  return (
    <div className={cn('flex items-center', className)}>
      <button
        type="button"
        onClick={handleClick}
        aria-pressed={enabled}
        aria-label={label}
        className={cn(
          'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm shadow-md border transition-colors',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-500',
          enabled
            ? 'bg-sky-600 text-white border-sky-700'
            : 'bg-white text-slate-800 border-slate-300 hover:bg-slate-50',
        )}
      >
        {enabled ? (
          <Mic className="h-4 w-4" aria-hidden="true" />
        ) : (
          <MicOff className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{enabled ? 'Voice: On' : 'Voice: Off'}</span>
      </button>
    </div>
  );
}

export default VoiceToggle;
