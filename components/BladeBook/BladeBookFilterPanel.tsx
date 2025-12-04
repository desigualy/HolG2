import React from 'react';

export interface BladeBookFilterPanelProps {
  sources?: string[];
  selectedSource?: string;
  onSourceChange?: (source: string | undefined) => void;
}

const BladeBookFilterPanel: React.FC<BladeBookFilterPanelProps> = ({
  sources = [],
  selectedSource,
  onSourceChange,
}) => {
  function handleSelect(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.target.value || undefined;
    onSourceChange?.(value);
  }

  return (
    <div className="flex items-center gap-3 text-xs">
      <label className="text-zinc-300">
        Source
        <select
          value={selectedSource || ''}
          onChange={handleSelect}
          className="ml-2 rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs text-zinc-100"
        >
          <option value="">All</option>
          {sources.map((src) => (
            <option key={src} value={src}>
              {src}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
};

export default BladeBookFilterPanel;
