import React from 'react';

export interface BlogPostCardProps {
  title: string;
  summary: string;
  date: string;
  readingTime?: string;
}

const BlogPostCard: React.FC<BlogPostCardProps> = ({
  title,
  summary,
  date,
  readingTime,
}) => {
  return (
    <article className="space-y-1 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      <h2 className="text-sm font-semibold">{title}</h2>
      <p className="text-[11px] text-zinc-400">
        {date}
        {readingTime ? ` · ${readingTime}` : null}
      </p>
      <p className="text-zinc-300">{summary}</p>
    </article>
  );
};

export default BlogPostCard;
