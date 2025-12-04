'use client';

import React from 'react';

export interface VoiceControlProps {
  listening: boolean;
  onToggle?: () => void;
}

const VoiceControl: React.FC<VoiceControlProps> = ({ listening, onToggle }) => {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-1 text-[11px] ${
        listening
          ? 'border-red-500 bg-red-900/40 text-red-100'
          : 'border-emerald-500 bg-emerald-900/40 text-emerald-100'
      }`}
    >
      <span>🎤</span>
      <span>{listening ? 'Listening…' : 'Voice'}</span>
    </button>
  );
};

export default VoiceControl;
