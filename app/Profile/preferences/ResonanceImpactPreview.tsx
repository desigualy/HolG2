// app/Profile/preferences/ResonanceImpactPreview.tsx
'use client';

import { useEffect, useState } from 'react';

import EmotionalCard from '@/components/ui/EmotionalCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Info } from 'lucide-react';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useToast } from '@/components/toast/useToast';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';

import { applyToneSofteners } from '@/lib/emotional/tone';
import * as resonanceService from '@/services/resonanceService';

// -----------------------------------------------------------------------------
// Local types
// -----------------------------------------------------------------------------

interface ResonanceImpact {
  currentResonance: number;
  projectedResonance: number;
  improvements: string[];
}

interface ResonanceImpactPreviewProps {
  userId: string;
  cognitiveLoad: number;
}

// -----------------------------------------------------------------------------
// Safe fetch wrapper
// -----------------------------------------------------------------------------

async function fetchResonanceImpactSafe(
  userId: string
): Promise<ResonanceImpact | null> {
  try {
    const fn =
      (resonanceService as any).calculateResonanceImpact ??
      (resonanceService as any).getResonanceImpact ??
      (resonanceService as any).getResonancePreview;

    if (typeof fn === 'function') {
      const data = await fn(userId);
      return data as ResonanceImpact;
    }
  } catch (err) {
    console.error('Resonance impact fetch failed', err);
  }
  return null;
}

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export default function ResonanceImpactPreview({
  userId,
  cognitiveLoad,
}: ResonanceImpactPreviewProps) {
  const [impact, setImpact] = useState<ResonanceImpact | null>(null);
  const [loading, setLoading] = useState(true);

  const { isDyslexic } = useDyslexiaFont();
  const { showError, showSuccess } = useToast();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  useEffect(() => {
    const fetchImpact = async () => {
      try {
        setLoading(true);
        const data = await fetchResonanceImpactSafe(userId);
        if (!data) throw new Error('No resonance impact data');
        setImpact(data);
      } catch {
        showError(
          'Unable to load resonance data',
          'Your impact preview may be limited'
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchImpact();

    const handleResonanceUpdate = () => void fetchImpact();

    window.addEventListener('resonanceUpdate', handleResonanceUpdate);
    return () =>
      window.removeEventListener('resonanceUpdate', handleResonanceUpdate);
  }, [userId, showError]);

  // ---------------------------------------------------------------------------
  // Loading
  // ---------------------------------------------------------------------------

  if (loading) {
    return (
      <EmotionalCard title="Loading...">
        <div className="space-y-4">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-32 w-full rounded-lg" />
          <Skeleton className="h-10 w-full rounded-lg" />
        </div>
      </EmotionalCard>
    );
  }

  // ---------------------------------------------------------------------------
  // No data state
  // ---------------------------------------------------------------------------

  if (!impact) {
    return (
      <EmotionalCard title="No Data">
        <div className="text-center p-4">
          <p className="text-soft-gray">Resonance data not available</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => window.location.reload()}
          >
            Try Again
          </Button>
        </div>
      </EmotionalCard>
    );
  }

  // ---------------------------------------------------------------------------
  // Main render
  // ---------------------------------------------------------------------------

  return (
    <EmotionalCard title="Resonance Impact">
      <div className="space-y-6 mt-4">
        <p className="text-soft-gray text-sm">
          How your preferences influence emotional alignment
        </p>

        <div className="flex items-start justify-between">
          <h3
            className={`font-gentle ${
              isDyslexic ? 'font-dyslexia' : ''
            }`.trim()}
          >
            Resonance Impact
          </h3>

          <Button
            variant="ghost"
            size="icon"
            aria-label="Learn about resonance"
            onClick={() =>
              showSuccess(
                'Understanding Resonance',
                'Resonance measures how well your travel experiences align with your preferences and needs.'
              )
            }
          >
            <Info size={18} />
          </Button>
        </div>

        <ResonanceVisualization
          currentResonance={impact.currentResonance}
          projectedResonance={impact.projectedResonance}
          cognitiveLoad={totalLoad}
        />

        <div className="space-y-3">
          <h4 className="font-medium">
            {applyToneSofteners('Expected Improvements', totalLoad)}
          </h4>

          <ul className="space-y-2">
            {impact.improvements.map((improvement: string, i: number) => (
              <li key={i} className="flex items-start">
                <div className="bg-soft-success-bg text-soft-success rounded-full w-5 h-5 flex items-center justify-center mr-2 mt-0.5">
                  ✓
                </div>

                <p
                  className={`text-sm ${
                    isDyslexic ? 'font-dyslexia' : ''
                  }`.trim()}
                >
                  {applyToneSofteners(improvement, totalLoad)}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <Button variant="outline" className="w-full">
          <a
            href="/ExplainAI?topic=resonance"
            target="_blank"
            rel="noreferrer"
            className="w-full block text-center"
          >
            Learn How Resonance Works
          </a>
        </Button>
      </div>
    </EmotionalCard>
  );
}

// -----------------------------------------------------------------------------
// Visualization shim (kept for TS safety unless you already have the real file)
// -----------------------------------------------------------------------------

interface ResonanceVisualizationProps {
  currentResonance: number;
  projectedResonance: number;
  cognitiveLoad: number;
}

function ResonanceVisualization(_props: ResonanceVisualizationProps) {
  return (
    <div className="rounded-lg border border-soft-gray-200 p-4 text-sm text-soft-gray">
      Resonance chart unavailable.
    </div>
  );
}

export { ResonanceVisualization };
