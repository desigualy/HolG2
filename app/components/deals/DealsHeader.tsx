import React from 'react';

export interface DealsHeaderProps {
  title: string;
  subtitle?: string;
}

const DealsHeader: React.FC<DealsHeaderProps> = ({ title, subtitle }) => {
  return (
    <header className="space-y-1 text-xs">
      <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
      {subtitle && <p className="text-zinc-400">{subtitle}</p>}
    </header>
  );
};

export default DealsHeader;
