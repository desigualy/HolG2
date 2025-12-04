
import React from 'react';
import LayoutShell from '@/components/Common/LayoutShell';

export interface LegalLayoutProps {
  title: string;
  children: React.ReactNode;
}

export const LegalLayout: React.FC<LegalLayoutProps> = ({ title, children }) => {
  const header = (
    <div className="mx-auto max-w-4xl px-4 py-3 text-sm font-medium text-zinc-100">
      {title}
    </div>
  );

  const footer = (
    <div className="mx-auto max-w-4xl px-4 py-3 text-[11px] text-zinc-500">
      This document is part of the LovDev.ai legal stack. No small print tricks.
    </div>
  );

  return (
    <LayoutShell header={header} footer={footer}>
      <div className="mx-auto max-w-4xl px-4 py-6 prose prose-invert prose-sm">
        {children}
      </div>
    </LayoutShell>
  );
};

export default LegalLayout;
