'use client';

import React from 'react';

export default function DialogHeader({ title, subtitle }) {
  return (
    <header className="border-b border-zinc-800 px-3 py-2 text-xs">
      <p className="text-sm font-semibold text-zinc-100">{title}</p>
      {subtitle && <p className="text-[11px] text-zinc-400">{subtitle}</p>}
    </header>
  );
}
