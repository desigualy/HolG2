import React from 'react';
import MapContainer from './MapContainer';
import MapControlPanel from './MapControlPanel';

export interface MapseerLayoutProps {
  controls?: React.ReactNode;
  children?: React.ReactNode;
}

const MapseerLayout: React.FC<MapseerLayoutProps> = ({ controls, children }) => {
  return (
    <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] text-xs">
      <MapContainer>{children}</MapContainer>
      <MapControlPanel>{controls}</MapControlPanel>
    </div>
  );
};

export default MapseerLayout;
