import React from 'react';

interface HealMonitorProps {
  resonance?: number;      // 0–1 or 0–10
  cognitiveLoad?: number;  // 0–100
}

function normalizeResonance(level?: number): number {
  if (level === undefined || Number.isNaN(level)) return 0;
  if (level <= 1 && level >= 0) return level;
  const clamped = Math.max(0, Math.min(10, level));
  return clamped / 10;
}

function normalizeLoad(load?: number): number {
  if (load === undefined || Number.isNaN(load)) return 0;
  return Math.max(0, Math.min(100, load));
}

function getLoadLabel(load: number): string {
  if (load < 30) return 'Low cognitive load';
  if (load < 65) return 'Manageable load';
  if (load < 85) return 'High load';
  return 'Overloaded';
}

const HealMonitor: React.FC<HealMonitorProps> = ({
  resonance,
  cognitiveLoad
}) => {
  const normalizedResonance = normalizeResonance(resonance);
  const resonancePercent = Math.round(normalizedResonance * 100);

  const loadPercent = normalizeLoad(cognitiveLoad);
  const loadLabel = getLoadLabel(loadPercent);

  const showResonance = resonance !== undefined;
  const showLoad = cognitiveLoad !== undefined;

  if (!showResonance && !showLoad) {
    // Silent no-op if nothing is passed
    return null;
  }

  return (
    <div className="w-full max-w-md mb-4 rounded-xl border border-white/10 bg-black/40 p-3">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold tracking-wide text-gray-300 uppercase">
          Heal Monitor
        </span>
        {showLoad && (
          <span className="text-[11px] text-gray-400">
            {loadLabel}
          </span>
        )}
      </div>

      {showResonance && (
        <div className="mb-3">
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-gray-400">Emotional Resonance</span>
            <span className="text-gray-300">{resonancePercent}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
            <div
              className="h-1.5 rounded-full bg-emerald-400/90 transition-all duration-300"
              style={{ width: `${resonancePercent}%` }}
            />
          </div>
        </div>
      )}

      {showLoad && (
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            <span className="text-gray-400">Cognitive Load</span>
            <span className="text-gray-300">{loadPercent}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-gray-800 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-300 ${
                loadPercent < 65
                  ? 'bg-sky-400/90'
                  : loadPercent < 85
                  ? 'bg-amber-400/90'
                  : 'bg-red-500/90'
              }`}
              style={{ width: `${loadPercent}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default HealMonitor;
