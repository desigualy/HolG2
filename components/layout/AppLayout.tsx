
import React from 'react';
import LayoutShell from '@/components/Common/LayoutShell';

export interface AppLayoutProps {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  sidebar?: React.ReactNode;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = (props) => {
  return <LayoutShell {...props} />;
};

export default AppLayout;
