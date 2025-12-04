// components/agents/AgentNetworkDashboard.tsx
// Server wrapper for AgentNetworkDashboard

import { Suspense } from 'react';
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import ClientComponent, {
  AgentDefinition,
} from './AgentNetworkDashboard.client';

export interface AgentNetworkDashboardServerProps {
  agents: AgentDefinition[];   // ✅ REQUIRED
  initialResonance?: number;   // server-only hint
  [key: string]: any;          // forward anything else to client
}

// Safe wrapper around the loosely-exported resonance helper
async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;

  if (typeof fn === 'function') {
    const v = await fn();
    if (typeof v === 'number') return v;
  }

  return 60; // safe default
}

export default async function AgentNetworkDashboardServer(
  props: AgentNetworkDashboardServerProps
) {
  const {
    agents,
    initialResonance,
    ...rest
  } = props;

  // We resolve resonance server-side but do NOT pass it down.
  const _resolvedResonance =
    typeof initialResonance === 'number'
      ? initialResonance
      : await getSessionResonanceSafe();

  return (
    <Suspense fallback={<div className="agent-loading">Loading AgentNetworkDashboard…</div>}>
      <ClientComponent
        agents={agents}   // ✅ REQUIRED PROP PASSED
        {...rest}
      />
    </Suspense>
  );
}
