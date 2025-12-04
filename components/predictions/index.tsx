import React from 'react';

export interface PredictionItem {
  label: string;
  value: string;
}

export interface PredictionsPanelProps {
  title: string;
  items: PredictionItem[];
}

const PredictionsPanel: React.FC<PredictionsPanelProps> = ({ title, items }) => {
  return (
    <section className="space-y-2 rounded-xl border border-sky-700 bg-black/80 p-3 text-xs text-sky-50">
      <p className="text-sm font-semibold">{title}</p>
      {items.length === 0 ? (
        <p className="text-[11px] text-sky-200/80">
          No predictions available yet.
        </p>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between rounded-md border border-sky-700/60 bg-sky-950/40 px-2 py-1"
            >
              <span>{item.label}</span>
              <span className="font-mono text-[11px] text-sky-100">
                {item.value}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default PredictionsPanel;
