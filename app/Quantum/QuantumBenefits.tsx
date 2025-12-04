// app/Quantum/QuantumBenefits.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { Zap, Globe, Gauge, Shield } from 'lucide-react';

interface QuantumBenefitsProps {
  cognitiveLoad: number;
}

export default function QuantumBenefits({ cognitiveLoad }: QuantumBenefitsProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  // ToneProfile fix: "gentle" is not allowed → use "soothing"
  const soften = (text: string) =>
    applyToneSofteners(text, {
      softness: totalLoad / 100,
      reassuranceBias: totalLoad / 200,
      voice: 'soothing',
    });

  const benefits = [
    {
      icon: <Zap size={24} />,
      title: 'Exponential Speed',
      description:
        'Quantum computers evaluate millions of route combinations simultaneously, finding optimal paths in seconds instead of hours.',
    },
    {
      icon: <Globe size={24} />,
      title: 'Complex Route Optimization',
      description:
        'Simultaneously optimizes for price, duration, comfort, and carbon footprint across all possible combinations.',
    },
    {
      icon: <Gauge size={24} />,
      title: 'Personalized Experience',
      description:
        'Considers your unique preferences and accessibility needs to find journeys that resonate with your travel style.',
    },
    {
      icon: <Shield size={24} />,
      title: 'Future-Proof Security',
      description:
        'Quantum-resistant encryption protects your travel data from next-generation cyber threats.',
    },
  ];

  return (
    <EmotionalCard>
      <div className="p-6">
        {/* Card header – previously passed as title prop */}
        <h2
          className={`text-xl font-gentle mb-2 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften('Quantum Travel Intelligence')}
        </h2>

        <p
          className={`text-soft-gray mb-6 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften('Why quantum actually matters for real-world journeys:')}
        </p>

        <div className="space-y-6">
          {benefits.map((benefit, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="bg-quantum-blue/10 p-3 rounded-lg text-quantum-blue">
                {benefit.icon}
              </div>

              <div>
                <h3
                  className={`font-medium mb-1 ${
                    isDyslexic ? 'font-dyslexia' : ''
                  }`}
                >
                  {soften(benefit.title)}
                </h3>

                <p
                  className={`text-soft-gray text-sm ${
                    isDyslexic ? 'font-dyslexia' : ''
                  }`}
                >
                  {soften(benefit.description)}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-quantum-blue/5 p-4 rounded-lg border border-quantum-blue/10">
          <p className={`text-sm ${isDyslexic ? 'font-dyslexia' : ''}`}>
            {soften(
              'Note: Quantum optimizations run on real quantum hardware when available, with automatic fallback to quantum simulators during peak demand.',
            )}
          </p>
        </div>
      </div>
    </EmotionalCard>
  );
}
