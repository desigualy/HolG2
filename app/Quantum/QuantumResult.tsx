// app/Quantum/QuantumResult.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { Button } from '@/components/ui/button';
import { Check, Zap } from 'lucide-react';

interface QuantumResultProps {
  result: any;
  cognitiveLoad: number;
}

export default function QuantumResult({ result, cognitiveLoad }: QuantumResultProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const soften = (t: string) =>
    applyToneSofteners(t, {
      softness: totalLoad / 100,
      reassuranceBias: totalLoad / 200,
      voice: 'soothing',
    });

  // Placeholder structured output
  const optimizationResult = {
    savings: 24.7,
    timeReduction: 35,
    comfortImprovement: 42,
    carbonReduction: 18,
    itinerary: {
      summary: 'Portland → Reykjavik → Berlin → Portland',
      duration: '12 days',
      cost: '$2,487',
      highlights: [
        'Northern Lights tour',
        'Cultural immersion',
        'Sustainable stays',
      ],
    },
  };

  return (
    <EmotionalCard>
      <div className="p-6">
        {/* HEADER */}
        <div className="flex items-center gap-3 mb-6">
          <div className="bg-quantum-blue/10 p-2 rounded-lg text-quantum-blue">
            <Zap size={24} />
          </div>
          <h2
            className={`text-2xl font-gentle ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('Quantum Optimization Complete')}
          </h2>
        </div>

        {/* METRICS */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-quantum-blue/5 p-4 rounded-lg text-center">
            <div className="text-2xl font-gentle text-quantum-blue">
              {optimizationResult.savings}%
            </div>
            <p className="text-sm text-soft-gray">
              {soften('Cost Savings')}
            </p>
          </div>

          <div className="bg-quantum-blue/5 p-4 rounded-lg text-center">
            <div className="text-2xl font-gentle text-quantum-blue">
              {optimizationResult.timeReduction}%
            </div>
            <p className="text-sm text-soft-gray">
              {soften('Time Reduction')}
            </p>
          </div>

          <div className="bg-quantum-blue/5 p-4 rounded-lg text-center">
            <div className="text-2xl font-gentle text-quantum-blue">
              {optimizationResult.comfortImprovement}%
            </div>
            <p className="text-sm text-soft-gray">
              {soften('Comfort Improvement')}
            </p>
          </div>

          <div className="bg-quantum-blue/5 p-4 rounded-lg text-center">
            <div className="text-2xl font-gentle text-quantum-blue">
              {optimizationResult.carbonReduction}%
            </div>
            <p className="text-sm text-soft-gray">
              {soften('Carbon Reduction')}
            </p>
          </div>
        </div>

        {/* ITINERARY BLOCK */}
        <div className="border-t border-soft-gray-200 pt-6 mb-6">
          <h3
            className={`font-medium mb-4 ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften('Optimized Itinerary')}
          </h3>

          <div className="flex items-start gap-4 mb-4">
            <div className="bg-quantum-blue/10 p-2 rounded-lg mt-1">
              <Check size={16} className="text-quantum-blue" />
            </div>

            <div>
              <p
                className={`font-medium ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {optimizationResult.itinerary.summary}
              </p>

              <p
                className={`text-soft-gray ${
                  isDyslexic ? 'font-dyslexia' : ''
                }`}
              >
                {optimizationResult.itinerary.duration} •{' '}
                {optimizationResult.itinerary.cost}
              </p>
            </div>
          </div>

          {/* HIGHLIGHTS */}
          <div className={`mb-6 ${isDyslexic ? 'font-dyslexia' : ''}`}>
            <p className="font-medium mb-2">
              {soften('Journey Highlights:')}
            </p>

            <ul className="space-y-1">
              {optimizationResult.itinerary.highlights.map((h, i) => (
                <li key={i} className="flex items-start">
                  <span className="text-quantum-blue mr-2">•</span>
                  {soften(h)}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button size="lg" className="flex-1">
            {soften('View Full Itinerary')}
          </Button>

          <Button variant="outline" size="lg" className="flex-1">
            {soften('Save for Later')}
          </Button>
        </div>
      </div>
    </EmotionalCard>
  );
}
