import React from 'react';

export interface AlertTypeBadgeProps {
  type: 'info' | 'success' | 'warning' | 'error';
}

const klass: Record<AlertTypeBadgeProps['type'], string> = {
  info: 'bg-sky-900/60 border-sky-600 text-sky-100',
  success: 'bg-emerald-900/60 border-emerald-600 text-emerald-100',
  warning: 'bg-amber-900/60 border-amber-600 text-amber-100',
  error: 'bg-red-900/70 border-red-700 text-red-100',
};

const AlertTypeBadge: React.FC<AlertTypeBadgeProps> = ({ type }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] uppercase tracking-wide ${klass[type]}`}
    >
      {type}
    </span>
  );
};

export default AlertTypeBadge;
