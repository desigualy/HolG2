import React from 'react';

export interface SeedModuleCardProps {
  name: string;
  seed: number;
}

const SeedModuleCard: React.FC<SeedModuleCardProps> = ({ name, seed }) => {
  return (
    <article className="space-y-1 rounded-lg border border-zinc-800 bg-zinc-950/80 p-2 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{name}</p>
      <p className="font-mono text-[11px] text-zinc-300">Seed: {seed}</p>
    </article>
  );
};

export default SeedModuleCard;
