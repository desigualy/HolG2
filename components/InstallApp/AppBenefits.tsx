import React from 'react';

export interface AppBenefitsProps {
  items: string[];
}

const AppBenefits: React.FC<AppBenefitsProps> = ({ items }) => {
  if (!items.length) return null;
  return (
    <ul className="space-y-1 text-xs text-zinc-100">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2">
          <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-emerald-500" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
};

export default AppBenefits;
