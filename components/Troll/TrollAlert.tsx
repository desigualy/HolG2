import React from 'react';

export interface TrollAlertProps {
  message: string;
  severity?: 'info' | 'warn' | 'block';
}

const styles: Record<NonNullable<TrollAlertProps['severity']>, string> = {
  info: 'border-sky-700 bg-sky-950/40 text-sky-100',
  warn: 'border-amber-700 bg-amber-950/40 text-amber-100',
  block: 'border-red-800 bg-red-950/60 text-red-50',
};

export const TrollAlert: React.FC<TrollAlertProps> = ({
  message,
  severity = 'info',
}) => {
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${styles[severity]}`}
    >
      <span className="mt-[1px]" aria-hidden>
        {severity === 'info' && '🧩'}
        {severity === 'warn' && '⚠️'}
        {severity === 'block' && '🚫'}
      </span>
      <p>{message}</p>
    </div>
  );
};

export default TrollAlert;
