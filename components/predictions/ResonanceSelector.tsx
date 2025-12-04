// components/predictions/ResonanceSelector.tsx
import React from 'react';

// Local, strictly-typed horizon union for this component
type HorizonId = 'short' | 'medium' | 'long';

interface ResonanceSelectorProps {
  selectedHorizon: HorizonId;
  onHorizonChange: (horizon: HorizonId) => void;
  focusDestination: string | null;
  onClearFocus: () => void;
  palette: {
    primary: string;
    background: string;
  };
  resonanceLevel: number; // 0–1
}

export const ResonanceSelector: React.FC<ResonanceSelectorProps> = ({
  selectedHorizon,
  onHorizonChange,
  focusDestination,
  onClearFocus,
  palette,
  resonanceLevel,
}) => {
  // Horizon values — strictly typed and aligned with the HorizonId union
  const horizons: { id: HorizonId; label: string }[] = [
    { id: 'short', label: 'Short Horizon (3mo)' },
    { id: 'medium', label: 'Medium Horizon (6mo)' },
    { id: 'long', label: 'Long Horizon (1yr)' },
  ];

  return (
    <div className="flex flex-wrap gap-4 items-center">
      {/* Horizon buttons */}
      <div className="flex flex-wrap gap-2">
        {horizons.map((horizon) => (
          <button
            key={horizon.id}
            onClick={() => onHorizonChange(horizon.id)}
            className={`px-4 py-2 rounded-full transition-all ${
              selectedHorizon === horizon.id
                ? 'font-medium'
                : 'opacity-80 hover:opacity-100'
            }`}
            style={{
              backgroundColor:
                selectedHorizon === horizon.id
                  ? palette.primary
                  : `${palette.primary}20`,
              color:
                selectedHorizon === horizon.id
                  ? palette.background
                  : palette.primary,
            }}
            aria-label={`Show ${horizon.label}`}
          >
            {horizon.label}
          </button>
        ))}
      </div>

      {/* Focused destination pill */}
      {focusDestination && (
        <div className="flex items-center bg-white bg-opacity-10 rounded-full pl-3 pr-2 py-1">
          <span className="mr-2 max-w-xs truncate">{focusDestination}</span>

          <button
            onClick={onClearFocus}
            className="rounded-full p-1 hover:bg-white hover:bg-opacity-20"
            aria-label="Clear focus"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      )}

      {/* Resonance bar */}
      <div className="ml-auto flex items-center gap-2">
        <div
          className="w-24 h-2 rounded-full"
          style={{ backgroundColor: `${palette.primary}30` }}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.max(0, Math.min(1, resonanceLevel)) * 100}%`,
              backgroundColor: palette.primary,
            }}
          />
        </div>

        <span className="text-sm">
          Resonance: {Math.round(Math.max(0, Math.min(1, resonanceLevel)) * 100)}%
        </span>
      </div>
    </div>
  );
};

export default ResonanceSelector;
