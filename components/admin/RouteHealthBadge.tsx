import React from 'react';

export interface RouteHealthBadgeProps {
  status: 'ok' | 'degraded' | 'down';
}

const statusClass: Record<RouteHealthBadgeProps['status'], string> = {
  ok: 'bg-emerald-900/60 border-emerald-600 text-emerald-100',
  degraded: 'bg-amber-900/60 border-amber-600 text-amber-100',
  down: 'bg-red-900/70 border-red-700 text-red-100',
};

const RouteHealthBadge: React.FC<RouteHealthBadgeProps> = ({ status }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${statusClass[status]}`}
    >
      {status}
    </span>
  );
};

export default RouteHealthBadge;
