// agents/CartElle.tsx
'use client';

import { useState, useEffect, useCallback } from 'react';
import useSoulprint from '@/components/Context/SoulprintContext';
import { calculateCartTotals } from '@/lib/packages';
import { triggerSoftHesitation, resolveHesitation } from '@/lib/emotional/emotionalStateDetector';
import CalmSection from '@/components/ui/CalmSection';
import GentleTitle from '@/components/ui/GentleTitle';
import ResonanceIndicator from '@/components/ui/ResonanceIndicator';

interface CartElleProps {
  cartItems: Array<{
    id: string;
    name: string;
    price: number;
    quantity: number;
  }>;
  onProceed: () => void;
  onAdjust: () => void;
}

export default function CartElle({ cartItems, onProceed, onAdjust }: CartElleProps) {
  const { soulprint, updateResonance } = useSoulprint();
  const [totals, setTotals] = useState({ subtotal: 0, taxes: 0, total: 0 });
  const [emotion, setEmotion] = useState<'steady' | 'uncertain' | 'hesitant' | 'ready'>(
    'steady'
  );

  useEffect(() => {
    const t = calculateCartTotals(cartItems);
    setTotals(t);

    if (t.total > 500) {
      setEmotion('uncertain');
      triggerSoftHesitation(soulprint);
    } else {
      resolveHesitation(soulprint);
      setEmotion('steady');
    }
  }, [cartItems, soulprint]);

  const handleProceed = useCallback(() => {
    if (emotion === 'uncertain') {
      setEmotion('hesitant');
      updateResonance('hesitation');
      return;
    }
    setEmotion('ready');
    updateResonance('confidence');
    onProceed();
  }, [emotion, updateResonance, onProceed]);

  return (
    <CalmSection className="p-6 rounded-xl border border-blue-200/40 bg-blue-50/30 backdrop-blur-sm">
      <GentleTitle title="Cart-Elle Check" subtitle="I’ll guide you through calmly." />

      <div className="mt-6 space-y-3">
        <div className="text-sm text-neutral-700">
          Items in cart: <strong>{cartItems.length}</strong>
        </div>
        <div className="text-sm text-neutral-700">
          Estimated total: <strong>£{totals.total.toFixed(2)}</strong>
        </div>

        <ResonanceIndicator state={emotion} />

        {emotion === 'uncertain' && (
          <p className="text-sm mt-3 text-yellow-700">
            Large total detected. It’s okay to pause or adjust your choices.
          </p>
        )}

        {emotion === 'hesitant' && (
          <p className="text-sm mt-3 text-red-700">
            I’m sensing hesitation. Adjust the cart or continue when you’re sure.
          </p>
        )}
      </div>

      <div className="mt-6 flex gap-4">
        <button
          onClick={onAdjust}
          className="px-4 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 transition"
        >
          Adjust Cart
        </button>
        <button
          onClick={handleProceed}
          className="px-4 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
        >
          Continue
        </button>
      </div>
    </CalmSection>
  );
}
