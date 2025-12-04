// components/agents/AgentDashboardSkeleton.tsx
// Server wrapper for AgentDashboardSkeleton

import { Suspense } from 'react';
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import ClientComponent from './AgentDashboardSkeleton.client';

export interface AgentDashboardSkeletonServerProps {
  /** Optional pre-computed resonance level; server-side only hint */
  initialResonance?: number;
  /** Arbitrary additional props to forward to the client agent core */
  [key: string]: any;
}

// Safe wrapper around the (loosely exported) resonance helper
async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;

  if (typeof fn === 'function') {
    const value = await fn();
    if (typeof value === 'number') return value;
  }

  return 60; // safe baseline
}

export default async function AgentDashboardSkeletonServer(
  props: AgentDashboardSkeletonServerProps
) {
  const { initialResonance, ...rest } = props;

  // We resolve resonance for potential future use, but we do NOT pass it
  // into ClientComponent because its props type doesn’t declare that field.
  const _resolvedResonance =
    typeof initialResonance === 'number'
      ? initialResonance
      : await getSessionResonanceSafe();

  return (
    <Suspense fallback={<div className="agent-loading">Loading AgentDashboardSkeleton…</div>}>
      <ClientComponent {...rest} />
    </Suspense>
  );
}
