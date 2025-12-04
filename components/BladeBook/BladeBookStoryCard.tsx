import React from 'react';

export interface BladeBookStoryCardProps {
  title: string;
  excerpt: string;
  source?: string;
  onOpen?: () => void;
}

const BladeBookStoryCard: React.FC<BladeBookStoryCardProps> = ({
  title,
  excerpt,
  source,
  onOpen,
}) => {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="w-full rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2 text-left text-xs hover:border-emerald-500"
    >
      <p className="text-sm font-semibold text-zinc-50">{title}</p>
      <p className="mt-1 line-clamp-3 text-[11px] text-zinc-300">{excerpt}</p>
      {source && (
        <p className="mt-1 text-[10px] uppercase tracking-wide text-zinc-500">
          {source}
        </p>
      )}
    </button>
  );
};

export default BladeBookStoryCard;
