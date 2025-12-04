
import React from 'react';
import LayoutShell from '@/components/Common/LayoutShell';

export interface DashboardLayoutProps {
  header: React.ReactNode;
  sidebar: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  header,
  sidebar,
  footer,
  children,
}) => {
  return (
    <LayoutShell header={header} sidebar={sidebar} footer={footer}>
      <div className="p-4 md:p-6">{children}</div>
    </LayoutShell>
  );
};

export default DashboardLayout;
