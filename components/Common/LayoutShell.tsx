
import React from 'react';

export interface LayoutShellProps {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}

const LayoutShell: React.FC<LayoutShellProps> = ({
  header,
  footer,
  sidebar,
  children,
}) => {
  return (
    <div className="min-h-screen grid grid-rows-[auto_1fr_auto] bg-black text-zinc-100">
      {header && <div className="border-b border-zinc-900">{header}</div>}
      <div className="flex">
        {sidebar && (
          <aside className="hidden md:block w-64 border-r border-zinc-900">
            {sidebar}
          </aside>
        )}
        <main className="flex-1">{children}</main>
      </div>
      {footer && <div className="border-t border-zinc-900">{footer}</div>}
    </div>
  );
};

export default LayoutShell;
