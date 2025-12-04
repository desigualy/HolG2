import React from 'react';

export interface MaplingNode {
  id: string;
  label: string;
  intensity: number; // 0-1
}

export interface MaplingNetworkProps {
  nodes: MaplingNode[];
}

const MaplingNetwork: React.FC<MaplingNetworkProps> = ({ nodes }) => {
  if (!nodes.length) {
    return (
      <p className="text-[11px] text-emerald-200/80">
        No maplings are currently active for this journey.
      </p>
    );
  }

  return (
    <ul className="space-y-1 text-xs">
      {nodes.map((node) => (
        <li
          key={node.id}
          className="flex items-center justify-between rounded-md border border-emerald-700/60 bg-black/60 px-2 py-1"
        >
          <span className="text-emerald-100">{node.label}</span>
          <span className="text-emerald-300">
            {(node.intensity * 100).toFixed(0)}%
          </span>
        </li>
      ))}
    </ul>
  );
};

export default MaplingNetwork;
