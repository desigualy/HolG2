import React from 'react';

export interface AgentHeaderProps {
  name: string;
  tagline: string;
}

const AgentHeader: React.FC<AgentHeaderProps> = ({ name, tagline }) => {
  return (
    <header className="space-y-0.5 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-zinc-400">{tagline}</p>
    </header>
  );
};

export default AgentHeader;
