import React from 'react';

export interface DealFilterPanelProps {
  minNights?: number;
  maxBudget?: number;
  onChangeMinNights?: (v: number | undefined) => void;
  onChangeMaxBudget?: (v: number | undefined) => void;
}

const DealFilterPanel: React.FC<DealFilterPanelProps> = ({
  minNights,
  maxBudget,
  onChangeMinNights,
  onChangeMaxBudget,
}) => {
  function handleNumber(
    e: React.ChangeEvent<HTMLInputElement>,
    cb?: (v: number | undefined) => void
  ) {
    const value = e.target.value;
    if (!cb) return;
    cb(value ? Number(value) : undefined);
  }

  return (
    <div className="flex flex-wrap gap-3 text-xs text-zinc-100">
      <label className="flex items-center gap-1">
        <span className="text-[11px] text-zinc-400">Min nights</span>
        <input
          type="number"
          min={1}
          value={minNights ?? ''}
          onChange={(e) => handleNumber(e, onChangeMinNights)}
          className="w-16 rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs"
        />
      </label>
      <label className="flex items-center gap-1">
        <span className="text-[11px] text-zinc-400">Max budget</span>
        <input
          type="number"
          min={0}
          value={maxBudget ?? ''}
          onChange={(e) => handleNumber(e, onChangeMaxBudget)}
          className="w-20 rounded-md border border-zinc-700 bg-black px-2 py-1 text-xs"
        />
      </label>
    </div>
  );
};

export default DealFilterPanel;
