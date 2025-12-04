'use client';

import React from 'react';

export default function DialogBody({ children }) {
  return (
    <div className="p-3 text-xs text-zinc-100">
      {children}
    </div>
  );
}
