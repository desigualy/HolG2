
import React from 'react';
import LandingLayout from './LandingLayout';

export interface MarketingLayoutProps {
  hero: React.ReactNode;
  children?: React.ReactNode;
}

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({
  hero,
  children,
}) => {
  return <LandingLayout hero={hero}>{children}</LandingLayout>;
};

export default MarketingLayout;
