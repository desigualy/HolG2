import React from 'react';

export interface AgentCardProps {
  name: string;
  description: string;
}

const AgentCard: React.FC<AgentCardProps> = ({ name, description }) => {
  return (
    <article className="space-y-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-zinc-300">{description}</p>
    </article>
  );
};

export default AgentCard;
