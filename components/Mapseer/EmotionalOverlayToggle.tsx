import React from 'react';

export interface EmotionalOverlayToggleProps {
  enabled: boolean;
  onToggle?: (value: boolean) => void;
}

const EmotionalOverlayToggle: React.FC<EmotionalOverlayToggleProps> = ({
  enabled,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={() => onToggle?.(!enabled)}
      className={`rounded-md border px-2 py-1 text-[11px] ${
        enabled
          ? 'border-emerald-600 bg-emerald-900/40 text-emerald-100'
          : 'border-zinc-700 bg-zinc-900 text-zinc-300'
      }`}
    >
      Emotional overlay: {enabled ? 'On' : 'Off'}
    </button>
  );
};

export default EmotionalOverlayToggle;
