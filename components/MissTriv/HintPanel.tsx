
import React from 'react';

export interface Hint {
  id: string;
  title: string;
  body: string;
  category?: string;
}

export interface HintPanelProps {
  hints: Hint[];
  onSelect?: (id: string) => void;
}

export const HintPanel: React.FC<HintPanelProps> = ({ hints, onSelect }) => {
  if (!hints.length) return null;

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">Miss Triv hints</h3>
        <p className="text-[11px] text-zinc-500">
          Gentle nudges, not spoilers. You still do the thinking.
        </p>
      </header>
      <ul className="space-y-1 text-xs">
        {hints.map((hint) => (
          <li key={hint.id}>
            <button
              type="button"
              onClick={() => onSelect && onSelect(hint.id)}
              className="w-full text-left rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 hover:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-zinc-100 font-medium">{hint.title}</p>
                {hint.category && (
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wide">
                    {hint.category}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400 line-clamp-2">
                {hint.body}
              </p>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default HintPanel;
