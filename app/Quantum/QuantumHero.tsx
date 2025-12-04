// app/Quantum/QuantumHero.tsx
'use client';

import { Button } from '@/components/ui/button';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { ArrowRight } from 'lucide-react';

interface QuantumHeroProps {
  cognitiveLoad: number;
}

export default function QuantumHero({ cognitiveLoad }: QuantumHeroProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const soften = (text: string) =>
    applyToneSofteners(text, {
      softness: totalLoad / 100,
      reassuranceBias: totalLoad / 200,
      voice: 'soothing',
    });

  return (
    <div className="relative isolate overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-quantum-blue/5 to-white"></div>

      <div className="max-w-4xl mx-auto text-center px-4 py-24 sm:py-32 lg:py-40">
        <div className="flex justify-center mb-6">
          <div className="relative rounded-full px-4 py-1.5 text-sm leading-6 text-quantum-blue ring-1 ring-quantum-blue/10 hover:ring-quantum-blue/20">
            <span className={isDyslexic ? 'font-dyslexia' : ''}>
              Introducing Quantum Travel Optimization
            </span>
          </div>
        </div>

        <h1
          className={`text-4xl sm:text-6xl font-gentle tracking-tight text-gray-900 mb-6 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften('Travel Planning at Quantum Speed')}
        </h1>

        <p
          className={`text-lg leading-8 text-soft-gray max-w-3xl mx-auto ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften(
            'Our quantum computing integration finds optimal travel routes by evaluating millions of possibilities simultaneously, saving you time and uncovering journeys you never imagined possible.'
          )}
        </p>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Button size="lg" className="group">
            <a href="#optimizer" className="inline-flex items-center">
              {soften('Optimize Your Journey')}
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </Button>

          <Button size="lg" variant="outline">
            <a href="#how-it-works" className="inline-flex items-center">
              {soften('How Quantum Works')}
            </a>
          </Button>
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white via-white/80 to-transparent -z-10"></div>
    </div>
  );
}
