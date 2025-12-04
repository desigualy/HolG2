
import React from 'react';

export interface VoiceCommandBarProps {
  listening: boolean;
  transcript: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

const VoiceCommandBar: React.FC<VoiceCommandBarProps> = ({
  listening,
  transcript,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 flex items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-2">
        <span
          className={[
            'h-2 w-2 rounded-full',
            listening ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-600',
          ].join(' ')}
        />
        <span className="text-zinc-300">
          {listening ? 'Listening…' : transcript || 'Awaiting command'}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {onCancel && (
          <button
            onClick={onCancel}
            className="px-2 py-1 rounded-md border border-zinc-700 text-zinc-400 hover:text-zinc-200"
          >
            Cancel
          </button>
        )}
        {onConfirm && (
          <button
            onClick={onConfirm}
            className="px-2 py-1 rounded-md bg-emerald-600 text-black hover:bg-emerald-500"
          >
            Confirm
          </button>
        )}
      </div>
    </div>
  );
};

export default VoiceCommandBar;
