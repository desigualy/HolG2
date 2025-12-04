import React from 'react';

interface ResonanceIndicatorProps {
  level: number;      // 0–1 or 0–10, we normalise
  small?: boolean;    // optional compact variant
}

function normalizeLevel(level: number): number {
  if (Number.isNaN(level)) return 0;
  if (level <= 1 && level >= 0) {
    // already on 0–1 scale
    return level;
  }

  // treat anything else as 0–10 scale
  const clamped = Math.max(0, Math.min(10, level));
  return clamped / 10;
}

function getLabel(level: number): string {
  if (level < 0.33) return 'Calm';
  if (level < 0.66) return 'Balanced';
  return 'Vibrant';
}

const ResonanceIndicator: React.FC<ResonanceIndicatorProps> = ({
  level,
  small
}) => {
  const normalized = normalizeLevel(level);
  const percent = Math.round(normalized * 100);
  const label = getLabel(normalized);

  const containerClasses = small
    ? 'w-full max-w-xs mb-2'
    : 'w-full max-w-md mb-4';

  const labelTextClass = small
    ? 'text-[11px] font-medium text-gray-200'
    : 'text-sm font-medium text-gray-200';

  const metaTextClass = small
    ? 'text-[10px] text-gray-400'
    : 'text-xs text-gray-400';

  const barHeightClass = small ? 'h-1.5' : 'h-2';

  return (
    <div className={containerClasses}>
      <div className="flex items-center justify-between mb-1">
        <span className={labelTextClass}>Resonance</span>
        <span className={metaTextClass}>
          {label} · {percent}%
        </span>
      </div>

      <div className={`w-full ${barHeightClass} rounded-full bg-gray-700 overflow-hidden`}>
        <div
          className={`${barHeightClass} rounded-full bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-500 transition-all duration-300`}
          style={{ width: `${percent}%` }}
        />
      </div>

      {!small && (
        <div className="flex justify-between mt-1 text-[11px] text-gray-500">
          <span>Calm</span>
          <span>Balanced</span>
          <span>Vibrant</span>
        </div>
      )}
    </div>
  );
};

export default ResonanceIndicator;
