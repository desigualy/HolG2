
import React from 'react';

export interface VoiceIndicatorProps {
  listening: boolean;
  error?: string;
}

const VoiceIndicator: React.FC<VoiceIndicatorProps> = ({ listening, error }) => {
  return (
    <div className="inline-flex items-center gap-2 text-[11px]">
      <span
        className={[
          'h-2 w-2 rounded-full',
          error
            ? 'bg-red-500'
            : listening
            ? 'bg-emerald-400 animate-pulse'
            : 'bg-zinc-500',
        ].join(' ')}
      />
      <span className="text-zinc-400">
        {error ? error : listening ? 'Listening…' : 'Idle'}
      </span>
    </div>
  );
};

export default VoiceIndicator;
