import React from 'react';

export interface MapControlPanelProps {
  children?: React.ReactNode;
}

const MapControlPanel: React.FC<MapControlPanelProps> = ({ children }) => {
  return (
    <aside className="space-y-2 rounded-xl border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      {children}
    </aside>
  );
};

export default MapControlPanel;
