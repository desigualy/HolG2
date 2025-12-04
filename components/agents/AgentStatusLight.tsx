import React from 'react';

export interface AgentStatusLightProps {
  status: 'idle' | 'thinking' | 'active';
}

const color: Record<AgentStatusLightProps['status'], string> = {
  idle: 'bg-zinc-500',
  thinking: 'bg-amber-400',
  active: 'bg-emerald-400',
};

const AgentStatusLight: React.FC<AgentStatusLightProps> = ({ status }) => {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-200">
      <span className={`h-2 w-2 rounded-full ${color[status]}`} />
      <span>{status}</span>
    </span>
  );
};

export default AgentStatusLight;
