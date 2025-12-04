import React from 'react';

export interface SystemMetaItem {
  label: string;
  value: string;
}

export interface SystemMetaGridProps {
  items: SystemMetaItem[];
}

const SystemMetaGrid: React.FC<SystemMetaGridProps> = ({ items }) => {
  if (!items.length) return null;
  return (
    <dl className="grid grid-cols-2 gap-2 text-[11px] text-zinc-100">
      {items.map((item) => (
        <div key={item.label}>
          <dt className="text-zinc-400">{item.label}</dt>
          <dd className="text-zinc-100">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
};

export default SystemMetaGrid;
