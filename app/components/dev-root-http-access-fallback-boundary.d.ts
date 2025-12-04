import type React from 'react';

export interface DevRootHttpAccessFallbackBoundaryProps {
  children: React.ReactNode;
}

/**
 * In dev, wraps children with a boundary that catches HTTP access issues
 * and renders a lightweight explanation instead of crashing the tree.
 */
declare const DevRootHttpAccessFallbackBoundary: React.ComponentType<DevRootHttpAccessFallbackBoundaryProps>;
export default DevRootHttpAccessFallbackBoundary;
