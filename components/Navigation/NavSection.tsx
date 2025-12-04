
import React from 'react';

export interface NavSectionProps {
  title: string;
  children: React.ReactNode;
}

export const NavSection: React.FC<NavSectionProps> = ({ title, children }) => {
  return (
    <div className="space-y-1">
      <p className="px-3 text-[11px] uppercase tracking-wide text-zinc-500 mt-3 mb-1">
        {title}
      </p>
      <div className="space-y-1">{children}</div>
    </div>
  );
};

export default NavSection;
