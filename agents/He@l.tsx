// agents/He@l.tsx
'use client';

import { useEffect, useState } from 'react';
import { detectEmotionalFatigue } from '@/lib/emotional/resonanceCalculator';
import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

export default function HealAgent() {
  const [state, setState] = useState<'calm' | 'tired' | 'fatigued' | 'overwhelmed'>('calm');
  const [score, setScore] = useState<number>(0);

  useEffect(() => {
    const check = () => {
      const r = detectEmotionalFatigue();
      setState(r.state);
      setScore(r.score);
    };

    check();
    const interval = setInterval(check, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <CalmSection className="p-6 bg-green-50/40 border border-green-200/50 rounded-xl">
      <GentleTitle
        title="He@l: Emotional Health"
        subtitle="Monitoring your load and keeping the interface gentle."
      />

      <ResonanceIndicator state={state} />

      <div className="mt-4 text-sm text-neutral-700 space-y-2">
        <div>Fatigue score: {score}</div>
        {state === 'tired' && <p>You’re slowing down a bit. The interface will simplify.</p>}
        {state === 'fatigued' && (
          <p>
            You’re carrying cognitive load. Information density will decrease until you stabilise.
          </p>
        )}
        {state === 'overwhelmed' && (
          <p className="text-red-700">
            You’re showing signs of overload. Taking a moment is absolutely fine.
          </p>
        )}
      </div>
    </CalmSection>
  );
}
