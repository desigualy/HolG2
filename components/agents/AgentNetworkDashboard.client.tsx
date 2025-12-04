// components/agents/AgentNetworkDashboard.client.tsx
'use client';

import React, { useMemo } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import AgentStatusLight from './AgentStatusLight';
import VoicePreviewButton from './VoicePreviewButton';

export interface AgentCapability {
  label: string;
  description?: string;
}

// Status as used in the network dashboard
export type NetworkAgentStatus = 'online' | 'offline' | 'degraded';

export interface AgentDefinition {
  id: string;
  name: string;
  title: string;
  status: NetworkAgentStatus;
  category: string;
  description: string;
  avatar_url?: string | null;
  tags: string[];
  capabilities: AgentCapability[];
  voice_profile?: string | null;
  uptime?: string;
}

export interface AgentNetworkDashboardProps {
  agents: AgentDefinition[];
}

function groupByCategory(
  agents: AgentDefinition[]
): Record<string, AgentDefinition[]> {
  return agents.reduce<Record<string, AgentDefinition[]>>((acc, agent) => {
    const key = agent.category || 'Uncategorised';
    if (!acc[key]) acc[key] = [];
    acc[key].push(agent);
    return acc;
  }, {});
}

// Map network status to AgentStatusLight’s expected union: 'active' | 'idle' | 'thinking'
function mapStatusForLight(
  status: NetworkAgentStatus
): 'active' | 'idle' | 'thinking' {
  switch (status) {
    case 'online':
      return 'active';
    case 'degraded':
      return 'thinking';
    case 'offline':
    default:
      return 'idle';
  }
}

const AgentCapabilities: React.FC<{ capabilities: AgentCapability[] }> = ({
  capabilities,
}) => {
  if (!capabilities.length) return null;

  return (
    <ul className="mt-2 space-y-1 text-sm text-gray-600">
      {capabilities.map((cap) => (
        <li key={cap.label} className="flex gap-2">
          <span className="font-medium text-emerald-700">{cap.label}</span>
          {cap.description && (
            <span className="text-gray-500">— {cap.description}</span>
          )}
        </li>
      ))}
    </ul>
  );
};

const AgentNetworkDashboard: React.FC<AgentNetworkDashboardProps> = ({
  agents,
}) => {
  const groupedAgents = useMemo(() => groupByCategory(agents), [agents]);
  const categories = useMemo(
    () => Object.keys(groupedAgents).sort(),
    [groupedAgents]
  );

  if (!categories.length) {
    return (
      <p className="text-sm text-gray-500">
        No agents are currently registered in the network.
      </p>
    );
  }

  return (
    <div className="space-y-10">
      {categories.map((category) => (
        <div key={category} className="border-b pb-10 last:border-b-0">
          <h2 className="mb-6 border-b border-emerald-100 pb-2 text-2xl font-semibold text-emerald-700">
            {category} Agents
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {groupedAgents[category].map((agent) => (
              <Card
                key={agent.id}
                className="transition-shadow duration-300 hover:shadow-lg"
              >
                <CardHeader className="flex flex-row items-start gap-4 pb-3">
                  <Avatar className="h-16 w-16">
                    {agent.avatar_url ? (
                      <AvatarImage src={agent.avatar_url} alt={agent.name} />
                    ) : null}
                    <AvatarFallback className="bg-emerald-100 text-2xl text-emerald-800">
                      {agent.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-xl">{agent.name}</CardTitle>
                      <AgentStatusLight status={mapStatusForLight(agent.status)} />
                    </div>
                    <p className="font-medium text-emerald-600">
                      {agent.title}
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {agent.tags.map((tag) => (
                        <Badge
                          key={tag}
                          variant="agentTag"
                          className="border border-emerald-200 bg-emerald-50 text-emerald-700"
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600">{agent.description}</p>

                  <AgentCapabilities capabilities={agent.capabilities} />

                  <div className="flex items-center justify-between border-t pt-3 text-sm text-gray-500">
                    {/* VoicePreviewButton’s actual props type doesn’t expose agentId/voiceProfile here,
                       so we render it as-is to satisfy its definition. */}
                    <VoicePreviewButton />
                    {agent.uptime && (
                      <div>
                        <span className="font-medium">Uptime:</span>{' '}
                        {agent.uptime}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AgentNetworkDashboard;
