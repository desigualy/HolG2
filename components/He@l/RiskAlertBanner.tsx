
import React from 'react';

export interface RiskAlertBannerProps {
  level: 'info' | 'watch' | 'risk' | 'critical';
  message: string;
}

const levelStyles: Record<RiskAlertBannerProps['level'], string> = {
  info: 'border-sky-700 bg-sky-950/40 text-sky-100',
  watch: 'border-amber-700 bg-amber-950/40 text-amber-100',
  risk: 'border-red-700 bg-red-950/40 text-red-100',
  critical: 'border-red-800 bg-red-950/70 text-red-50',
};

const levelLabel: Record<RiskAlertBannerProps['level'], string> = {
  info: 'Info',
  watch: 'Watch',
  risk: 'Risk',
  critical: 'Critical',
};

export const RiskAlertBanner: React.FC<RiskAlertBannerProps> = ({
  level,
  message,
}) => {
  return (
    <div
      className={`rounded-xl border px-3 py-2 text-xs flex items-start gap-2 ${levelStyles[level]}`}
    >
      <span className="mt-[2px] text-sm" aria-hidden>
        {level === 'info' && 'ℹ️'}
        {level === 'watch' && '👀'}
        {level === 'risk' && '⚠️'}
        {level === 'critical' && '🛑'}
      </span>
      <div>
        <p className="font-semibold uppercase tracking-wide text-[11px]">
          {levelLabel[level]}
        </p>
        <p className="text-[11px]">{message}</p>
      </div>
    </div>
  );
};

export default RiskAlertBanner;
