import React from 'react';

export interface MoodSelectorProps {
  options: string[];
  value?: string;
  onChange?: (value: string) => void;
}

const MoodSelector: React.FC<MoodSelectorProps> = ({ options, value, onChange }) => {
  return (
    <div className="flex flex-wrap gap-1 text-[11px] text-zinc-100">
      {options.map((opt) => {
        const active = opt === value;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange?.(opt)}
            className={`rounded-full border px-2 py-0.5 ${
              active
                ? 'border-emerald-600 bg-emerald-900/50 text-emerald-100'
                : 'border-zinc-700 bg-zinc-900 text-zinc-300'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
};

export default MoodSelector;
