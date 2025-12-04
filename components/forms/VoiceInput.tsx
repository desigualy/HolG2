'use client';

import React from 'react';

export interface VoiceInputProps {
  listening: boolean;
  transcript: string;
  onToggle?: () => void;
}

const VoiceInput: React.FC<VoiceInputProps> = ({
  listening,
  transcript,
  onToggle,
}) => {
  return (
    <div className="space-y-1 rounded-xl border border-zinc-800 bg-black/80 p-3 text-xs text-zinc-100">
      <button
        type="button"
        onClick={onToggle}
        className={`rounded-md px-3 py-1.5 text-[11px] ${
          listening
            ? 'bg-red-600 text-black'
            : 'bg-emerald-600 text-black'
        }`}
      >
        {listening ? 'Stop listening' : 'Start voice input'}
      </button>
      <p className="min-h-[2rem] whitespace-pre-wrap text-zinc-300">
        {transcript || 'Your voice transcript will appear here.'}
      </p>
    </div>
  );
};

export default VoiceInput;
