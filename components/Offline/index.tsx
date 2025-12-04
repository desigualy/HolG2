// components/Offline/index.tsx
import React from 'react';
import OfflineStatus from './OfflineStatus';
import OfflineIndicator from './OfflineIndicator';
import OfflineJourneys from './OfflineJourneys';
import OfflineActions from './OfflineActions';

export interface OfflineShellProps {
  /** Optional resonance / calm level (0–1) used by child components */
  resonance?: number;
}

/**
 * OfflineShell
 *
 * Composes the full offline UI stack.
 * Server-safe. Hooks only used inside child components.
 */
export function OfflineShell({ resonance = 0.7 }: OfflineShellProps) {
  return (
    <div className="offline-shell space-y-6">
      {/* Small status pill / banner */}
      <OfflineIndicator />

      {/* Primary status block — REQUIRE resonance */}
      <OfflineStatus resonance={resonance} />

      {/* Cached journeys browser */}
      <OfflineJourneys resonance={resonance} />

      {/* Quick actions + voice helpers */}
      <OfflineActions resonance={resonance} />
    </div>
  );
}

// Barrel exports
export { OfflineStatus, OfflineIndicator, OfflineJourneys, OfflineActions };

export default OfflineShell;
