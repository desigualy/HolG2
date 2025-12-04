
import React from 'react';

export interface FixSuggestion {
  id: string;
  title: string;
  description?: string;
  impact?: 'low' | 'medium' | 'high';
  estimatedMinutes?: number;
}

export interface FixSuggestionListProps {
  suggestions: FixSuggestion[];
  onSelect?: (id: string) => void;
}

const impactLabel: Record<NonNullable<FixSuggestion['impact']>, string> = {
  low: 'Low impact',
  medium: 'Medium impact',
  high: 'High impact',
};

export const FixSuggestionList: React.FC<FixSuggestionListProps> = ({
  suggestions,
  onSelect,
}) => {
  if (!suggestions.length) {
    return (
      <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-xs text-zinc-500">
        No suggestions yet – DogsBod-i only recommends changes when it is confident.
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">Suggested fixes</h3>
        <p className="text-[11px] text-zinc-500">
          These are optional. You stay in charge – DogsBod-i just points at the leaks.
        </p>
      </header>
      <ul className="space-y-2 text-xs">
        {suggestions.map((s) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => onSelect && onSelect(s.id)}
              className="w-full text-left rounded-lg border border-zinc-800 bg-zinc-900/70 px-3 py-2 hover:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <p className="text-zinc-100 font-medium">{s.title}</p>
                <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                  {s.impact && <span>{impactLabel[s.impact]}</span>}
                  {typeof s.estimatedMinutes === 'number' && (
                    <span>{s.estimatedMinutes} min</span>
                  )}
                </div>
              </div>
              {s.description && (
                <p className="text-[11px] text-zinc-400">{s.description}</p>
              )}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default FixSuggestionList;
