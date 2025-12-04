import React from 'react';

export interface OfflineCapabilitiesProps {
  description: string;
}

const OfflineCapabilities: React.FC<OfflineCapabilitiesProps> = ({ description }) => {
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-950/80 p-3 text-xs text-zinc-100">
      <p className="text-[11px] font-semibold text-zinc-200">
        Offline capabilities
      </p>
      <p className="mt-1 text-zinc-300">{description}</p>
    </div>
  );
};

export default OfflineCapabilities;
