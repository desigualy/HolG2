import React from 'react';

export interface BladeBookContentProps {
  title: string;
  summary?: string;
  body?: string;
  tags?: string[];
}

const BladeBookContent: React.FC<BladeBookContentProps> = ({
  title,
  summary,
  body,
  tags = [],
}) => {
  return (
    <article className="space-y-2 text-xs text-zinc-100">
      <header className="space-y-1">
        <h2 className="text-sm font-semibold text-zinc-50">{title}</h2>
        {summary && <p className="text-zinc-300">{summary}</p>}
      </header>
      {body && <p className="text-zinc-200 whitespace-pre-wrap">{body}</p>}
      {tags.length > 0 && (
        <ul className="mt-1 flex flex-wrap gap-1 text-[11px] text-zinc-300">
          {tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full border border-zinc-700 bg-zinc-900 px-2 py-0.5"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
};

export default BladeBookContent;
