import React from 'react';

export interface MaintenanceStatusProps {
  windowLabel: string;
  status: 'scheduled' | 'active' | 'complete';
}

const MaintenanceStatus: React.FC<MaintenanceStatusProps> = ({
  windowLabel,
  status,
}) => {
  return (
    <section className="space-y-1 rounded-xl border border-amber-700 bg-black/70 p-3 text-xs text-amber-50">
      <p className="text-sm font-semibold">Maintenance window</p>
      <p className="text-amber-100/90">{windowLabel}</p>
      <p className="text-[11px] text-amber-300/90">Status: {status}</p>
    </section>
  );
};

export default MaintenanceStatus;
