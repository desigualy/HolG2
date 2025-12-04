import React from 'react';

export interface StatusPillProps {
  label: string;
  colorClass?: string;
}

const StatusPill: React.FC<StatusPillProps> = ({ label, colorClass }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] ${
        colorClass || 'border-zinc-700 bg-zinc-900 text-zinc-200'
      }`}
    >
      {label}
    </span>
  );
};

export default StatusPill;
