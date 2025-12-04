
import React from 'react';

export interface TrollInsightCardProps {
  title: string;
  body: string;
  tag?: string;
}

export const TrollInsightCard: React.FC<TrollInsightCardProps> = ({
  title,
  body,
  tag,
}) => {
  return (
    <article className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-xs space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-zinc-100 font-semibold">{title}</h3>
        {tag && (
          <span className="text-[10px] text-zinc-500 uppercase tracking-wide">
            {tag}
          </span>
        )}
      </div>
      <p className="text-zinc-300">{body}</p>
    </article>
  );
};

export default TrollInsightCard;
