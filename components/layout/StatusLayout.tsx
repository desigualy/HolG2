
import React from 'react';
import LayoutShell from '@/components/Common/LayoutShell';

export interface StatusLayoutProps {
  header?: React.ReactNode;
  children: React.ReactNode;
}

export const StatusLayout: React.FC<StatusLayoutProps> = ({
  header,
  children,
}) => {
  return (
    <LayoutShell header={header}>
      <div className="px-4 py-6 mx-auto w-full max-w-3xl">{children}</div>
    </LayoutShell>
  );
};

export default StatusLayout;
