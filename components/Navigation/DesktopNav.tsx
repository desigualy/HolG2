
import React from 'react';
import NavSection from './NavSection';

export interface DesktopNavProps {
  sections: {
    id: string;
    title: string;
    children: React.ReactNode;
  }[];
}

export const DesktopNav: React.FC<DesktopNavProps> = ({ sections }) => {
  return (
    <nav className="hidden md:flex items-center gap-4 text-sm">
      {sections.map((section) => (
        <div key={section.id} className="flex items-center gap-2">
          <span className="text-[11px] uppercase tracking-wide text-zinc-500">
            {section.title}
          </span>
          <div className="flex items-center gap-1">{section.children}</div>
        </div>
      ))}
    </nav>
  );
};

export default DesktopNav;
