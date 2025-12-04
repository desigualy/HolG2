
import React from 'react';

export interface SidebarNavProps {
  header?: React.ReactNode;
  children: React.ReactNode;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({ header, children }) => {
  return (
    <nav className="h-full flex flex-col">
      {header && <div className="px-3 py-2 border-b border-zinc-900">{header}</div>}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">{children}</div>
    </nav>
  );
};

export default SidebarNav;
