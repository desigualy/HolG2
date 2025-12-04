'use client';

import React from 'react';
import { cn } from '@/lib/utils/cn';

type AgentStatus = 'online' | 'idle' | 'busy' | 'offline' | 'error';

interface AgentStatusLightProps {
  status: AgentStatus;
}

const statusConfig: Record<
  AgentStatus,
  { color: string; label: string; tooltip: string }
> = {
  online: {
    color: 'bg-green-500',
    label: 'Online',
    tooltip: 'Agent is online and responsive'
  },
  idle: {
    color: 'bg-yellow-400',
    label: 'Idle',
    tooltip: 'Agent is idle but available'
  },
  busy: {
    color: 'bg-orange-500',
    label: 'Busy',
    tooltip: 'Agent is processing a request'
  },
  offline: {
    color: 'bg-gray-400',
    label: 'Offline',
    tooltip: 'Agent is currently offline'
  },
  error: {
    color: 'bg-red-500',
    label: 'Error',
    tooltip: 'Agent encountered an error'
  }
};

function AgentStatusLight({ status }: AgentStatusLightProps) {
  const config = statusConfig[status] ?? statusConfig.offline;

  return (
    <div className="flex items-center" title={config.tooltip}>
      <span className={cn('w-3 h-3 rounded-full', config.color)} />
      <span className="ml-1 text-sm text-gray-500">{config.label}</span>
    </div>
  );
}

export default AgentStatusLight;
