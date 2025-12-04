'use client';

import React from 'react';

export interface MemoryFilterState {
  year?: string;
  resonance?: 'low' | 'medium' | 'high' | 'all';
  tripType?: 'solo' | 'family' | 'group' | 'work' | 'all';
}

interface MemoryFiltersProps {
  value: MemoryFilterState;
  onChange: (next: MemoryFilterState) => void;
}

const MemoryFilters: React.FC<MemoryFiltersProps> = ({ value, onChange }) => {
  const update = (partial: Partial<MemoryFilterState>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="mb-4 flex flex-wrap gap-3 rounded-lg bg-gray-50 p-3 text-xs">
      <div className="flex flex-col">
        <label className="mb-1 font-medium text-gray-700">Year</label>
        <input
          type="text"
          inputMode="numeric"
          pattern="\d{4}"
          value={value.year ?? ''}
          onChange={(e) => update({ year: e.target.value || undefined })}
          className="rounded border border-gray-300 px-2 py-1 text-xs"
          placeholder="Any"
        />
      </div>

      <div className="flex flex-col">
        <label className="mb-1 font-medium text-gray-700">Resonance</label>
        <select
          value={value.resonance ?? 'all'}
          onChange={(e) =>
            update({
              resonance: e.target.value as MemoryFilterState['resonance'],
            })
          }
          className="rounded border border-gray-300 px-2 py-1 text-xs"
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>

      <div className="flex flex-col">
        <label className="mb-1 font-medium text-gray-700">Trip type</label>
        <select
          value={value.tripType ?? 'all'}
          onChange={(e) =>
            update({
              tripType: e.target.value as MemoryFilterState['tripType'],
            })
          }
          className="rounded border border-gray-300 px-2 py-1 text-xs"
        >
          <option value="all">All</option>
          <option value="solo">Solo</option>
          <option value="family">Family</option>
          <option value="group">Group</option>
          <option value="work">Work</option>
        </select>
      </div>
    </div>
  );
};

export default MemoryFilters;