import React from 'react';

export interface DealCardProps {
  id: string;
  title: string;
  price: string;
}

export interface DealsListProps {
  items: DealCardProps[];
}

const DealsList: React.FC<DealsListProps> = ({ items }) => {
  if (!items.length) {
    return (
      <p className="text-xs text-zinc-400">
        No deals match your filters right now.
      </p>
    );
  }

  return (
    <ul className="space-y-2 text-xs">
      {items.map((d) => (
        <li
          key={d.id}
          className="flex items-center justify-between rounded-lg border border-zinc-800 bg-zinc-950/80 px-3 py-2"
        >
          <span className="text-zinc-100">{d.title}</span>
          <span className="font-semibold text-emerald-300">{d.price}</span>
        </li>
      ))}
    </ul>
  );
};

export default DealsList;
