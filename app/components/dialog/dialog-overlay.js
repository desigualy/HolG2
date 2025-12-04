'use client';

import React from 'react';

export default function DialogOverlay({ children }) {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70">
      {children}
    </div>
  );
}
