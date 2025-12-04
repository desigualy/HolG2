'use client';

import React from 'react';

export default function DefaultLayout({ children }) {
  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <div className="mx-auto max-w-6xl px-4 py-4">
        {children}
      </div>
    </div>
  );
}
