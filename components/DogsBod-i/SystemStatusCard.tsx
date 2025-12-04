
import React from 'react';
import HealthMeter from './HealthMeter';

export interface SystemStatusCardProps {
  label?: string;
  healthScore: number;
  incidents24h: number;
  degradedServices?: number;
}

export const SystemStatusCard: React.FC<SystemStatusCardProps> = ({
  label = "Runtime status",
  healthScore,
  incidents24h,
  degradedServices,
}) => {
  return (
    <section className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 space-y-3">
      <header>
        <h3 className="text-sm font-semibold text-zinc-100">{label}</h3>
        <p className="text-[11px] text-zinc-500">
          Quick summary of how much pain the system is in right now.
        </p>
      </header>
      <HealthMeter score={healthScore} />
      <div className="flex items-center justify-between text-[11px] text-zinc-400">
        <span>Incidents (24h)</span>
        <span className="text-zinc-200 font-mono">{incidents24h}</span>
      </div>
      {typeof degradedServices === "number" && (
        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <span>Degraded services</span>
          <span className="text-zinc-200 font-mono">
            {degradedServices || "None"}
          </span>
        </div>
      )}
    </section>
  );
};

export default SystemStatusCard;
