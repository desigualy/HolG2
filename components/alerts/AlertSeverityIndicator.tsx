import React from 'react';

export interface AlertSeverityIndicatorProps {
  level: 'low' | 'medium' | 'high';
}

const classByLevel: Record<AlertSeverityIndicatorProps['level'], string> = {
  low: 'bg-emerald-900/60 border-emerald-600 text-emerald-100',
  medium: 'bg-amber-900/60 border-amber-600 text-amber-100',
  high: 'bg-red-900/70 border-red-700 text-red-100',
};

const AlertSeverityIndicator: React.FC<AlertSeverityIndicatorProps> = ({ level }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-wide ${classByLevel[level]}`}
    >
      {level} risk
    </span>
  );
};

export default AlertSeverityIndicator;
