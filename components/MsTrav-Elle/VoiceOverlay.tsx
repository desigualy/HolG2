
import React from 'react';

export interface VoiceOverlayProps {
  listening: boolean;
  transcript?: string;
}

export const VoiceOverlay: React.FC<VoiceOverlayProps> = ({
  listening,
  transcript,
}) => {
  if (!listening && !transcript) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex justify-center pointer-events-none">
      <div className="pointer-events-auto m-4 max-w-xl w-full rounded-2xl border border-emerald-700 bg-black/90 px-4 py-3 shadow-2xl">
        <div className="flex items-center justify-between gap-2 mb-2 text-[11px]">
          <span className="text-emerald-300 uppercase tracking-wide">
            Ms Trav-Elle · Voice
          </span>
          <span
            className={[
              'inline-flex items-center gap-1',
              listening ? 'text-emerald-400' : 'text-zinc-500',
            ].join(' ')}
          >
            <span
              className={[
                'h-1.5 w-1.5 rounded-full',
                listening ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500',
              ].join(' ')}
            />
            {listening ? 'Listening…' : 'Last command'}
          </span>
        </div>
        <p className="text-xs text-zinc-200 whitespace-pre-wrap min-h-[1.5rem]">
          {transcript || 'Say where you want to go, or ask about your route.'}
        </p>
      </div>
    </div>
  );
};

export default VoiceOverlay;
