
import React, { useState } from 'react';

export interface MobileNavProps {
  children: React.ReactNode;
}

export const MobileNav: React.FC<MobileNavProps> = ({ children }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-xs text-zinc-200"
      >
        <span className="text-lg" aria-hidden>
          ☰
        </span>
        <span>{open ? 'Close' : 'Menu'}</span>
      </button>
      {open && (
        <div className="mt-2 rounded-xl border border-zinc-800 bg-zinc-950 p-2 space-y-1">
          {children}
        </div>
      )}
    </div>
  );
};

export default MobileNav;
