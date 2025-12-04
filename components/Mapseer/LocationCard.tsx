import React from 'react';

export interface LocationCardProps {
  name: string;
  region: string;
  summary?: string;
}

const LocationCard: React.FC<LocationCardProps> = ({ name, region, summary }) => {
  return (
    <article className="rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-xs text-zinc-100">
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-[11px] text-zinc-400">{region}</p>
      {summary && <p className="mt-1 text-zinc-300">{summary}</p>}
    </article>
  );
};

export default LocationCard;
