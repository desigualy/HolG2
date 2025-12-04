'use client';

import React from 'react';

export interface VoicePreviewButtonProps {
  label?: string;
  onPlay?: () => void;
}

const VoicePreviewButton: React.FC<VoicePreviewButtonProps> = ({ label, onPlay }) => {
  return (
    <button
      type="button"
      onClick={onPlay}
      className="inline-flex items-center gap-1 rounded-md border border-zinc-700 bg-zinc-900 px-2 py-1 text-[11px] text-zinc-100 hover:border-emerald-500"
    >
      <span>▶</span>
      <span>{label || 'Preview voice'}</span>
    </button>
  );
};

export default VoicePreviewButton;
