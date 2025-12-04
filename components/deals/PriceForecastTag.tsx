import React from 'react';

export interface PriceForecastTagProps {
  trend: 'up' | 'down' | 'steady';
}

const label: Record<PriceForecastTagProps['trend'], string> = {
  up: 'Likely to rise',
  down: 'Likely to fall',
  steady: 'Stable',
};

const PriceForecastTag: React.FC<PriceForecastTagProps> = ({ trend }) => {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-sky-600 bg-sky-950/60 px-2 py-0.5 text-[11px] text-sky-100">
      <span>
        {trend === 'up' && '⬆'}
        {trend === 'down' && '⬇'}
        {trend === 'steady' && '⟷'}
      </span>
      <span>{label[trend]}</span>
    </span>
  );
};

export default PriceForecastTag;
