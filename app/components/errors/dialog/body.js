'use client';

import React from 'react';

export default function ErrorDialogBody({ title, message }) {
  return (
    <div className="space-y-1 text-xs text-zinc-100">
      <p className="text-sm font-semibold text-red-200">{title}</p>
      <p className="text-red-100/90">{message}</p>
    </div>
  );
}
