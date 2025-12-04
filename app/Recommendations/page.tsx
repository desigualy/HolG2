// app/Recommendations/page.tsx
import { Metadata } from 'next';
import resonanceCache from '@/lib/resonance/resonanceCache';
import RecommendationsClient from '@/components/MsTrav-Elle/RecommendationsClient';

export const metadata: Metadata = {
  title: 'Journey Recommendations | HolidayGo2',
  description:
    'Emotion-aware journey recommendations guided by Ms Trav-Elle, tuned for neurodivergent calm and clarity.',
  robots: 'noindex, nofollow',
};

export default async function RecommendationsPage() {
  // Default resonance if cache lookup fails or shape is unexpected
  let resonanceNumeric = 50;

  try {
    // resonanceCache.get expects at least a soulprintId argument
    const raw = await (resonanceCache as any).get?.('anonymous-session');

    if (typeof raw === 'number') {
      // If the cache already returns a number
      resonanceNumeric = raw;
    } else if (raw && typeof raw === 'object') {
      // Try common numeric fields on ResonanceValue-like objects
      if (typeof (raw as any).resonance === 'number') {
        resonanceNumeric = (raw as any).resonance;
      } else if (typeof (raw as any).value === 'number') {
        resonanceNumeric = (raw as any).value;
      }
    }
  } catch {
    // Swallow and keep the default resonanceNumeric
  }

  return <RecommendationsClient resonance={resonanceNumeric} />;
}
