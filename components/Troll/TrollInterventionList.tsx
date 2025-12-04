
import React from 'react';

export interface TrollIntervention {
  id: string;
  label: string;
  action: string;
  status?: 'pending' | 'applied' | 'skipped';
}

export interface TrollInterventionListProps {
  items: TrollIntervention[];
  onSelect?: (id: string) => void;
}

const statusColor: Record<NonNullable<TrollIntervention['status']>, string> = {
  pending: 'text-amber-300',
  applied: 'text-emerald-300',
  skipped: 'text-zinc-400',
};

export const TrollInterventionList: React.FC<TrollInterventionListProps> = ({
  items,
  onSelect,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-3 space-y-2 text-xs">
      <h3 className="text-sm font-semibold text-zinc-100">
        Troll interventions
      </h3>
      <ul className="space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => onSelect && onSelect(item.id)}
              className="w-full text-left rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 hover:bg-zinc-900"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-zinc-200">{item.label}</span>
                {item.status && (
                  <span
                    className={`text-[10px] uppercase tracking-wide ${statusColor[item.status]}`}
                  >
                    {item.status}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-zinc-400">{item.action}</p>
            </button>
          </li>
        ))}
        {items.length === 0 && (
          <p className="text-[11px] text-zinc-500">
            Troll has not suggested any moderation steps yet.
          </p>
        )}
      </ul>
    </section>
  );
};

export default TrollInterventionList;
