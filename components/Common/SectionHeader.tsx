
import React from 'react';

export interface SectionHeaderProps {
  title: string;
  description?: string;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, description }) => {
  return (
    <div className="mb-3">
      <h2 className="text-sm font-semibold text-zinc-100">{title}</h2>
      {description && (
        <p className="text-[11px] text-zinc-500">{description}</p>
      )}
    </div>
  );
};

export default SectionHeader;
