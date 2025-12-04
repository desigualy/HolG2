import React from 'react';

export interface MapContainerProps {
  children?: React.ReactNode;
}

const MapContainer: React.FC<MapContainerProps> = ({ children }) => {
  return (
    <div className="flex h-64 w-full items-center justify-center rounded-xl border border-zinc-800 bg-black/80 text-xs text-zinc-500">
      {children || 'Map goes here'}
    </div>
  );
};

export default MapContainer;
