// components/agents/AgentCapabilities.tsx
// Server wrapper for AgentCapabilities

import { Suspense } from 'react';
import * as resonanceCalculator from '@/lib/emotional/resonanceCalculator';
import ClientComponent from './AgentCapabilities.client';

/**
 * These props must align with what AgentCapabilities.client.tsx expects.
 * YOU WERE PASSING string[] — FIX: convert to AgentCapability[]
 */
export interface AgentCapabilitiesServerProps {
  agentId: string;
  capabilities: string[];        // incoming raw list
  initialResonance?: number;     // server-only hint, NOT forwarded to client
  [key: string]: any;
}

// Safe wrapper around the (loosely exported) resonance helper
async function getSessionResonanceSafe(): Promise<number> {
  const fn = (resonanceCalculator as any).getSessionResonance;

  if (typeof fn === 'function') {
    const value = await fn();
    if (typeof value === 'number') return value;
  }

  return 60; // safe default
}

export default async function AgentCapabilitiesServer(
  props: AgentCapabilitiesServerProps
) {
  const {
    agentId,
    capabilities,
    initialResonance,
    ...rest
  } = props;

  // FIX: Convert string[] → AgentCapability[]
  const mappedCapabilities = capabilities.map((cap) => ({
    id: cap,
    label: cap.charAt(0).toUpperCase() + cap.slice(1),
    description: undefined,
    enabled: true,
  }));

  const _resolvedResonance =
    typeof initialResonance === 'number'
      ? initialResonance
      : await getSessionResonanceSafe();

  return (
    <Suspense fallback={<div className="agent-loading">Loading AgentCapabilities…</div>}>
      <ClientComponent
        agentId={agentId}
        capabilities={mappedCapabilities}   // FIXED
        {...rest}
      />
    </Suspense>
  );
}
