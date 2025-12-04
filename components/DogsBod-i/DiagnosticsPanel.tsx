
import React from 'react';

export interface DiagnosticsMetric {
  id: string;
  label: string;
  value: string;
  hint?: string;
  level?: 'info' | 'warn' | 'error';
}

export interface DiagnosticsPanelProps {
  title?: string;
  metrics: DiagnosticsMetric[];
}

const levelDot: Record<NonNullable<DiagnosticsMetric['level']>, string> = {
  info: 'bg-sky-400',
  warn: 'bg-amber-400',
  error: 'bg-red-500',
};

export const DiagnosticsPanel: React.FC<DiagnosticsPanelProps> = ({
  title = "Diagnostics",
  metrics,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">{title}</h3>
        <p className="text-[11px] text-zinc-500">
          DogsBod-i's current read on the system. Purely descriptive – no changes made.
        </p>
      </header>
      <div className="space-y-1 text-xs">
        {metrics.map((metric) => (
          <div
            key={metric.id}
            className="flex items-start justify-between gap-2 rounded-lg bg-zinc-900/60 border border-zinc-800 px-3 py-2"
          >
            <div className="flex items-start gap-2">
              <span
                className={`mt-[5px] h-1.5 w-1.5 rounded-full ${
                  metric.level ? levelDot[metric.level] : 'bg-zinc-500'
                }`}
              />
              <div>
                <p className="text-zinc-100">{metric.label}</p>
                {metric.hint && (
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    {metric.hint}
                  </p>
                )}
              </div>
            </div>
            <p className="text-zinc-200 font-mono text-[11px] whitespace-nowrap">
              {metric.value}
            </p>
          </div>
        ))}
        {metrics.length === 0 && (
          <p className="text-[11px] text-zinc-500">
            No diagnostics to show yet – DogsBod-i is waiting for events.
          </p>
        )}
      </div>
    </section>
  );
};

export default DiagnosticsPanel;
