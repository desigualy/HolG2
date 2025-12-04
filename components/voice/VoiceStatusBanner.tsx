
import React from 'react';

export interface VoiceStatusBannerProps {
  listening: boolean;
  transcript?: string;
  error?: string;
}

const VoiceStatusBanner: React.FC<VoiceStatusBannerProps> = ({
  listening,
  transcript,
  error,
}) => {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs space-y-1">
      <div className="flex items-center gap-2">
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
        <span className="text-zinc-300">
          {error ? error : listening ? 'Listening…' : 'Idle'}
        </span>
      </div>
      <p className="text-zinc-400 whitespace-pre-wrap">
        {transcript || (error ? '' : 'Say something to begin.')}
      </p>
    </div>
  );
};

export default VoiceStatusBanner;
