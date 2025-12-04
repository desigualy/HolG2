'use client';

import React from 'react';
import DialogOverlay from './dialog-overlay';
import DialogBody from './dialog-body';
import DialogHeader from './dialog-header';

export default function Dialog({ open, onClose, children, title, subtitle }) {
  if (!open) return null;

  return (
    <DialogOverlay>
      <div className="w-full max-w-sm rounded-xl border border-zinc-800 bg-zinc-950/95 shadow-xl">
        {title && <DialogHeader title={title} subtitle={subtitle} />}
        <DialogBody>{children}</DialogBody>
        {onClose && (
          <div className="flex justify-end border-t border-zinc-800 px-3 py-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-zinc-800 px-3 py-1 text-[11px] text-zinc-100 hover:bg-zinc-700"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </DialogOverlay>
  );
}
