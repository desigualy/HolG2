// app/Profile/index/ResonanceDashboard.tsx
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

import * as resonanceService from '@/services/resonanceService';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';

// -----------------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------------

interface ResonanceData {
  overallScore: number;
  travelScore: number;
  comfortScore: number;
  insights: string[];
}

interface ResonanceDashboardProps {
  userId: string;
  cognitiveLoad: number;
}

// -----------------------------------------------------------------------------
// Safe service wrapper
// -----------------------------------------------------------------------------

async function fetchUserResonanceSafe(
  userId: string
): Promise<ResonanceData | null> {
  try {
    const fn =
      (resonanceService as any).fetchUserResonance ??
      (resonanceService as any).getUserResonance ??
      (resonanceService as any).getResonanceSummary;

    if (typeof fn === 'function') {
      return (await fn(userId)) as ResonanceData;
    }
  } catch (err) {
    console.error('Resonance load error:', err);
  }
  return null;
}

// -----------------------------------------------------------------------------
// Local helpers
// -----------------------------------------------------------------------------

function calculateResonanceColor(score: number): string {
  const clamped = Math.max(0, Math.min(100, score));
  const hue = (clamped / 100) * 120; // red → green
  return `hsl(${hue}, 80%, 60%)`;
}

// Map numeric cognitive load into a ToneProfile-shaped object
const toneProfileFromLoad = (load: number) =>
  ({
    softness: Math.min(1, Math.max(0, 0.3 + load / 200)),
    reassuranceBias: Math.min(1, Math.max(0, 0.4 + load / 250)),
    voice: 'GENTLE',
  } as any);

// -----------------------------------------------------------------------------
// Component
// -----------------------------------------------------------------------------

export default function ResonanceDashboard({
  userId,
  cognitiveLoad,
}: ResonanceDashboardProps) {
  const [resonanceData, setResonanceData] = useState<ResonanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const totalLoad = cognitiveLoad + currentLoad;

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchUserResonanceSafe(userId);

        if (!data) throw new Error('No data');
        setResonanceData(data);
      } catch (err) {
        setError('Failed to load resonance data');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [userId]);

  if (loading) return <ResonanceSkeleton />;

  if (error) {
    return (
      <Card>
        <CardContent className="p-6 text-center">
          <p className="text-soft-error">{error}</p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => location.reload()}
          >
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (!resonanceData) return null;

  const overallColor = calculateResonanceColor(resonanceData.overallScore);
  const travelColor = calculateResonanceColor(resonanceData.travelScore);
  const comfortColor = calculateResonanceColor(resonanceData.comfortScore);

  const getMessage = (): string => {
    const score = resonanceData.overallScore;
    if (score >= 85)
      return 'Your travel style is in perfect harmony with your needs';
    if (score >= 70)
      return 'Your travel preferences resonate well with your experiences';
    if (score >= 50)
      return "We\'re aligning your travel experiences with your preferences";
    return "Let\'s refine your travel preferences for better experiences";
  };

  return (
    <Card>
      <CardContent className="p-6">
        {/* HEADER */}
        <div className="flex justify-between items-start mb-4">
          <div>
            <h2
              className={`text-xl font-gentle ${
                isDyslexic ? 'font-dyslexia' : ''
              }`}
            >
              Travel Resonance
            </h2>

            <p className="text-soft-gray mt-1">
              {applyToneSofteners(
                getMessage(),
                toneProfileFromLoad(totalLoad)
              )}
            </p>
          </div>

          <Button size="icon" variant="ghost">
            <Download size={18} />
          </Button>
        </div>

        {/* METRIC GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <ResonanceMetric
            label="Overall Resonance"
            value={resonanceData.overallScore}
            color={overallColor}
            cognitiveLoad={totalLoad}
          />
          <ResonanceMetric
            label="Travel Style"
            value={resonanceData.travelScore}
            color={travelColor}
            cognitiveLoad={totalLoad}
          />
          <ResonanceMetric
            label="Comfort Alignment"
            value={resonanceData.comfortScore}
            color={comfortColor}
            cognitiveLoad={totalLoad}
          />
        </div>

        {/* INSIGHTS */}
        <div className="mt-6">
          <h3 className="font-medium mb-3">Resonance Insights</h3>

          <ul className="space-y-2">
            {resonanceData.insights.slice(0, 3).map((insight, i) => (
              <li key={i} className="flex items-start">
                <div
                  className="w-2 h-2 rounded-full mt-2 mr-3"
                  style={{ backgroundColor: overallColor }}
                />
                <p className={`text-sm ${isDyslexic ? 'font-dyslexia' : ''}`}>
                  {applyToneSofteners(
                    insight,
                    toneProfileFromLoad(totalLoad)
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>

        {/* IMPROVE RESONANCE BUTTON */}
        <Button variant="outline" className="w-full mt-6">
          <Link href="/Profile/preferences" className="w-full block text-center">
            Improve Resonance
          </Link>
        </Button>
      </CardContent>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// Skeleton loader
// -----------------------------------------------------------------------------

function ResonanceSkeleton() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-6">
          <div>
            <Skeleton className="h-6 w-40 mb-2" />
            <Skeleton className="h-4 w-56" />
          </div>
          <Skeleton className="w-9 h-9 rounded-full" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          {[...Array(3)].map((_, i) => (
            <div key={i}>
              <Skeleton className="h-5 w-32 mb-2" />
              <Skeleton className="h-10 w-full rounded-lg" />
            </div>
          ))}
        </div>

        <div className="mt-6 space-y-3">
          <Skeleton className="h-5 w-40 mb-3" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex items-center">
              <Skeleton className="w-3 h-3 rounded-full mr-3" />
              <Skeleton className="h-4 flex-1" />
            </div>
          ))}
        </div>

        <Skeleton className="h-10 w-full mt-6 rounded-lg" />
      </CardContent>
    </Card>
  );
}

// -----------------------------------------------------------------------------
// METRIC COMPONENT
// -----------------------------------------------------------------------------

interface ResonanceMetricProps {
  label: string;
  value: number;
  color: string;
  cognitiveLoad: number;
}

function ResonanceMetric({
  label,
  value,
  color,
  cognitiveLoad,
}: ResonanceMetricProps) {
  return (
    <div>
      <p className="text-soft-gray text-sm mb-1">
        {applyToneSofteners(label, toneProfileFromLoad(cognitiveLoad))}
      </p>

      <div
        className="text-3xl font-gentle rounded-lg p-3 text-center"
        style={{ backgroundColor: `${color}10`, color }}
      >
        {Math.round(value)}%
      </div>
    </div>
  );
}
