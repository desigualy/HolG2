"use client";

import React from "react";

export interface AgentCapability {
  id: string;
  label: string;
  description?: string;
  enabled?: boolean;
}

export interface AgentCapabilitiesProps {
  agentId: string;
  capabilities: AgentCapability[];
  onToggleCapability?: (capabilityId: string, enabled: boolean) => void;
  className?: string;
}

/**
 * Renders a simple grid of capabilities for a given agent.
 * Intended to be used inside the Agent Dashboard.
 */
const AgentCapabilities: React.FC<AgentCapabilitiesProps> = ({
  agentId,
  capabilities,
  onToggleCapability,
  className = "",
}) => {
  if (!capabilities || capabilities.length === 0) {
    return (
      <section className={className} aria-label={`Capabilities for ${agentId}`}>
        <p className="text-sm text-muted-foreground">
          No capabilities have been registered for this agent yet.
        </p>
      </section>
    );
  }

  return (
    <section className={className} aria-label={`Capabilities for ${agentId}`}>
      <h2 className="text-sm font-semibold mb-2">
        Agent capabilities
      </h2>
      <ul className="grid gap-2 md:grid-cols-2">
        {capabilities.map((capability) => {
          const enabled = capability.enabled ?? true;
          return (
            <li
              key={capability.id}
              className="flex items-start justify-between rounded-md border px-3 py-2 text-sm"
            >
              <div className="flex-1 pr-4">
                <div className="font-medium">{capability.label}</div>
                {capability.description && (
                  <p className="text-xs text-muted-foreground">
                    {capability.description}
                  </p>
                )}
              </div>
              {onToggleCapability && (
                <button
                  type="button"
                  onClick={() => onToggleCapability(capability.id, !enabled)}
                  className={`inline-flex h-6 w-11 items-center rounded-full border text-[10px] ${
                    enabled
                      ? "bg-emerald-600 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}
                  aria-pressed={enabled}
                >
                  <span className="mx-auto">
                    {enabled ? "ON" : "OFF"}
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default AgentCapabilities;
