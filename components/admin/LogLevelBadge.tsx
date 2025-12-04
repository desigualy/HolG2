import React from 'react';

export interface LogLevelBadgeProps {
  level: 'debug' | 'info' | 'warn' | 'error';
}

const levelClass: Record<LogLevelBadgeProps['level'], string> = {
  debug: 'bg-zinc-900 border-zinc-700 text-zinc-300',
  info: 'bg-sky-900/60 border-sky-600 text-sky-100',
  warn: 'bg-amber-900/60 border-amber-600 text-amber-100',
  error: 'bg-red-900/70 border-red-700 text-red-100',
};

const LogLevelBadge: React.FC<LogLevelBadgeProps> = ({ level }) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] uppercase tracking-wide ${levelClass[level]}`}
    >
      {level}
    </span>
  );
};

export default LogLevelBadge;
