import React from 'react';

export interface DestinationFilterPanelProps {
  regions: string[];
  selectedRegion?: string;
  onChangeRegion?: (value: string | undefined) => void;
}

const DestinationFilterPanel: React.FC<DestinationFilterPanelProps> = ({
  regions,
  selectedRegion,
  onChangeRegion,
}) => {
  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const v = e.target.value || undefined;
    onChangeRegion?.(v);
  }

  return (
    <div className="flex items-center gap-2 text-xs text-zinc-100">
      <span className="text-[11px] text-zinc-400">Region</span>
      <select
        value={selectedRegion || ''}
        onChange={handleChange}
        className="rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs"
      >
        <option value="">Anywhere</option>
        {regions.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
    </div>
  );
};

export default DestinationFilterPanel;
