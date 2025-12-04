
import React from 'react';

export interface HintPopoverProps {
  title: string;
  body: string;
  onClose?: () => void;
}

export const HintPopover: React.FC<HintPopoverProps> = ({
  title,
  body,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/70">
      <div className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
        <header className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-zinc-500 hover:text-zinc-300"
            >
              Close
            </button>
          )}
        </header>
        <p className="text-xs text-zinc-200 whitespace-pre-wrap">{body}</p>
      </div>
    </div>
  );
};

export default HintPopover;
