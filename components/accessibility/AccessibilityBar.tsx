import React from 'react';

export interface AccessibilityBarProps {
  onIncreaseText?: () => void;
  onDecreaseText?: () => void;
  onToggleDyslexiaMode?: () => void;
}

const AccessibilityBar: React.FC<AccessibilityBarProps> = ({
  onIncreaseText,
  onDecreaseText,
  onToggleDyslexiaMode,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-full border border-zinc-700 bg-black/70 px-3 py-1.5 text-[11px] text-zinc-200">
      <span className="mr-1 text-zinc-400">Accessibility</span>
      <button
        type="button"
        onClick={onDecreaseText}
        className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5"
      >
        A-
      </button>
      <button
        type="button"
        onClick={onIncreaseText}
        className="rounded-md border border-zinc-700 bg-zinc-900 px-2 py-0.5"
      >
        A+
      </button>
      <button
        type="button"
        onClick={onToggleDyslexiaMode}
        className="rounded-md border border-emerald-600 bg-emerald-900/40 px-2 py-0.5 text-emerald-100"
      >
        Dyslexia mode
      </button>
    </div>
  );
};

export default AccessibilityBar;
