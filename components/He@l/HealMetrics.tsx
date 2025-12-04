
import React from 'react';

export interface HealMetric {
  id: string;
  label: string;
  value: string;
  target?: string;
  status?: 'ok' | 'watch' | 'risk';
}

export interface HealMetricsProps {
  metrics: HealMetric[];
}

const pillColor: Record<NonNullable<HealMetric['status']>, string> = {
  ok: 'bg-emerald-900/70 border-emerald-600 text-emerald-100',
  watch: 'bg-amber-900/70 border-amber-500 text-amber-100',
  risk: 'bg-red-900/70 border-red-600 text-red-100',
};

export const HealMetrics: React.FC<HealMetricsProps> = ({ metrics }) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
      <h3 className="text-sm font-semibold text-zinc-100 mb-2">He@l metrics</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
        {metrics.map((m) => (
          <div
            key={m.id}
            className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 flex flex-col gap-1"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-zinc-300">{m.label}</span>
              {m.status && (
                <span
                  className={`px-2 py-0.5 rounded-full border text-[10px] uppercase tracking-wide ${pillColor[m.status]}`}
                >
                  {m.status}
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-400">
              <span className="text-zinc-100 font-mono">{m.value}</span>
              {m.target && <span>Target {m.target}</span>}
            </div>
          </div>
        ))}
        {metrics.length === 0 && (
          <p className="text-[11px] text-zinc-500">
            No wellbeing metrics supplied yet.
          </p>
        )}
      </div>
    </section>
  );
};

export default HealMetrics;
