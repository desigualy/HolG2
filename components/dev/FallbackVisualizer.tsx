"use client";
import React from "react";

export interface FallbackScenario {
  id: string;
  name: string;
  description: string;
  severity: number;
  agents: string[];
  recovery: string;
}

export interface AgentStatus {
  id: string;
  status: string;
  load: number;
}

interface FallbackVisualizerProps {
  scenario: FallbackScenario;
  statuses: AgentStatus[];
  isActive: boolean;
}

export default function FallbackVisualizer({
  scenario,
  statuses,
  isActive,
}: FallbackVisualizerProps) {
  return (
    <div className="p-4 bg-white bg-opacity-5 rounded-lg">
      <h3 className="text-lg font-semibold mb-3">
        {scenario.name} Visualization
      </h3>

      <div className="text-sm opacity-80 mb-6">{scenario.description}</div>

      <div className="space-y-3">
        {statuses.map((agent) => (
          <div
            key={agent.id}
            className="p-3 rounded bg-black bg-opacity-20 flex justify-between items-center"
          >
            <div>
              <div className="font-semibold">{agent.id}</div>
              <div className="text-xs opacity-70">{agent.status}</div>
            </div>

            <div className="font-mono text-sm opacity-80">{agent.load}%</div>
          </div>
        ))}
      </div>

      {isActive && (
        <div className="mt-6 text-center text-blue-400 font-semibold animate-pulse">
          Simulation in progress…
        </div>
      )}
    </div>
  );
}
