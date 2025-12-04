
import React from 'react';

export interface SafetyChecklistItem {
  id: string;
  label: string;
  completed?: boolean;
}

export interface SafetyChecklistProps {
  items: SafetyChecklistItem[];
  onToggle?: (id: string) => void;
}

export const SafetyChecklist: React.FC<SafetyChecklistProps> = ({
  items,
  onToggle,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-2">
      <h3 className="text-sm font-semibold text-zinc-100">Safety checklist</h3>
      <ul className="space-y-1 text-xs">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggle && onToggle(item.id)}
              className={[
                'h-4 w-4 rounded border flex items-center justify-center text-[10px]',
                item.completed
                  ? 'bg-emerald-500 border-emerald-400 text-black'
                  : 'bg-black border-zinc-600 text-transparent',
              ].join(' ')}
              aria-pressed={!!item.completed}
            >
              ✓
            </button>
            <span
              className={[
                'cursor-default',
                item.completed ? 'text-zinc-400 line-through' : 'text-zinc-200',
              ].join(' ')}
            >
              {item.label}
            </span>
          </li>
        ))}
        {items.length === 0 && (
          <p className="text-[11px] text-zinc-500">
            No safety steps defined for this flow.
          </p>
        )}
      </ul>
    </section>
  );
};

export default SafetyChecklist;
