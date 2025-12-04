// app/Profile/preferences/ResonanceVisualization.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';

interface ResonanceVisualizationProps {
  currentResonance: number;
  projectedResonance: number;
  cognitiveLoad: number;
}

// Local fallback – replaces missing calculateResonanceColor export
function calculateResonanceColor(score: number): string {
  const clamped = Math.max(0, Math.min(100, score));
  // 0% → red, 100% → green
  const hue = (clamped / 100) * 120;
  return `hsl(${hue}, 80%, 60%)`;
}

export default function ResonanceVisualization({
  currentResonance,
  projectedResonance,
  cognitiveLoad,
}: ResonanceVisualizationProps) {
  const { isDyslexic } = useDyslexiaFont();

  // Cognitive load adaptation
  const showDetailed = cognitiveLoad < 75;

  const currentColor = calculateResonanceColor(currentResonance);
  const projectedColor = calculateResonanceColor(projectedResonance);

  const getImprovementDirection = () => {
    if (projectedResonance > currentResonance + 5) return 'increase';
    if (projectedResonance < currentResonance - 5) return 'decrease';
    return 'stable';
  };

  const improvementMessage =
    {
      increase: 'Improved travel alignment',
      decrease: 'More tailored experiences',
      stable: 'Consistent resonance',
    }[getImprovementDirection()] ?? 'Resonance update';

  return (
    <div className="space-y-4">
      {showDetailed ? (
        <div className="flex items-end justify-between">
          <div className="text-center">
            <p className="text-soft-gray text-sm">Current</p>
            <div
              className="text-2xl font-gentle rounded-lg p-3 w-24"
              style={{
                backgroundColor: `${currentColor}10`,
                color: currentColor,
              }}
            >
              {Math.round(currentResonance)}%
            </div>
          </div>

          <div className="text-center mx-4">
            <div className="text-soft-gray mb-8">→</div>
            <p
              className={`text-xs text-soft-gray ${
                isDyslexic ? 'font-dyslexia' : ''
              }`.trim()}
            >
              {improvementMessage}
            </p>
          </div>

          <div className="text-center">
            <p className="text-soft-gray text-sm">Projected</p>
            <div
              className="text-2xl font-gentle rounded-lg p-3 w-24"
              style={{
                backgroundColor: `${projectedColor}10`,
                color: projectedColor,
              }}
            >
              {Math.round(projectedResonance)}%
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center">
          <div className="inline-flex items-baseline gap-2">
            <span
              className="text-xl font-gentle"
              style={{ color: currentColor }}
            >
              {Math.round(currentResonance)}%
            </span>
            <span className="text-soft-gray">→</span>
            <span
              className="text-2xl font-gentle"
              style={{ color: projectedColor }}
            >
              {Math.round(projectedResonance)}%
            </span>
          </div>
          <p
            className={`text-soft-gray text-sm mt-1 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`.trim()}
          >
            {improvementMessage}
          </p>
        </div>
      )}

      <div className="relative pt-1">
        <div className="flex mb-2 items-center justify-between">
          <div>
            <span className="text-xs font-semibold inline-block text-soft-gray">
              Alignment Progress
            </span>
          </div>
          <div className="text-right">
            <span className="text-xs font-semibold inline-block text-soft-gray">
              {Math.round(projectedResonance)}%
            </span>
          </div>
        </div>

        <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-soft-gray-200">
          <div
            className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center transition-all duration-500"
            style={{
              width: `${projectedResonance}%`,
              backgroundColor: projectedColor,
            }}
          ></div>
        </div>
      </div>
    </div>
  );
}
