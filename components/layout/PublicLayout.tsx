
import React from 'react';
import LayoutShell from '@/components/Common/LayoutShell';

export interface PublicLayoutProps {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  header,
  footer,
  children,
}) => {
  return (
    <LayoutShell header={header} footer={footer}>
      <div className="px-4 py-6 mx-auto w-full max-w-5xl">{children}</div>
    </LayoutShell>
  );
};

export default PublicLayout;
