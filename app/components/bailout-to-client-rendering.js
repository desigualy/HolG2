'use client';

import React from 'react';

/**
 * Tiny wrapper component used when we need to force a subtree
 * to render on the client side only.
 */
export default function BailoutToClientRendering({ children }) {
  return <>{children}</>;
}
