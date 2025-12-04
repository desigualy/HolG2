
import React from 'react';

export interface VoiceToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

const VoiceToggle: React.FC<VoiceToggleProps> = ({ enabled, onToggle }) => {
  return (
    <button
      onClick={onToggle}
      className={[
        'px-3 py-1 rounded-md text-xs border',
        enabled
          ? 'bg-emerald-600 text-black border-emerald-500'
          : 'bg-black border-zinc-800 text-zinc-400',
      ].join(' ')}
    >
      {enabled ? 'Voice On' : 'Voice Off'}
    </button>
  );
};

export default VoiceToggle;
