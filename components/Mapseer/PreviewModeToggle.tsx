import React from 'react';

export interface PreviewModeToggleProps {
  enabled: boolean;
  onToggle?: (value: boolean) => void;
}

const PreviewModeToggle: React.FC<PreviewModeToggleProps> = ({
  enabled,
  onToggle,
}) => {
  return (
    <button
      type="button"
      onClick={() => onToggle?.(!enabled)}
      className={`rounded-md border px-2 py-1 text-[11px] ${
        enabled
          ? 'border-sky-500 bg-sky-900/40 text-sky-100'
          : 'border-zinc-700 bg-zinc-900 text-zinc-300'
      }`}
    >
      Preview mode: {enabled ? 'On' : 'Off'}
    </button>
  );
};

export default PreviewModeToggle;
