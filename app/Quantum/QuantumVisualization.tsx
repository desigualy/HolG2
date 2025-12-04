// app/Quantum/QuantumVisualization.tsx
'use client';

import { useState, useEffect } from 'react';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import { Button } from '@/components/ui/button';
import { Play, Pause, RefreshCw } from 'lucide-react';

interface QuantumVisualizationProps {
  cognitiveLoad: number;
}

export default function QuantumVisualization({
  cognitiveLoad,
}: QuantumVisualizationProps) {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();
  const totalLoad = cognitiveLoad + currentLoad;

  const soften = (text: string) =>
    applyToneSofteners(text, {
      softness: totalLoad / 100,
      reassuranceBias: totalLoad / 200,
      voice: 'soothing',
    });

  const [isPlaying, setIsPlaying] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying) {
      interval = setInterval(() => {
        setSimulationStep((prev) => (prev < 4 ? prev + 1 : 0));
      }, 2000);
    }

    return () => clearInterval(interval);
  }, [isPlaying]);

  const steps = [
    {
      title: 'Classical Processing',
      description: 'Traditional computers evaluate routes one by one',
    },
    {
      title: 'Quantum Initialization',
      description: 'Qubits are prepared in superposition states',
    },
    {
      title: 'Quantum Parallelism',
      description: 'All possible routes evaluated simultaneously',
    },
    {
      title: 'Quantum Interference',
      description: 'Undesirable paths cancel each other out',
    },
    {
      title: 'Optimal Path Found',
      description: 'Measurement reveals the best journey',
    },
  ];

  return (
    <div id="how-it-works" className="space-y-6">
      <div className="flex justify-between items-center">
        <h2
          className={`text-2xl font-gentle ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften('How Quantum Optimization Works')}
        </h2>

        <div className="flex gap-2">
          <Button
            size="icon"
            variant="outline"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause simulation' : 'Play simulation'}
          >
            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
          </Button>

          <Button
            size="icon"
            variant="outline"
            onClick={() => {
              setSimulationStep(0);
              setIsPlaying(false);
            }}
            aria-label="Reset simulation"
          >
            <RefreshCw size={16} />
          </Button>
        </div>
      </div>

      <div className="bg-quantum-blue/5 rounded-xl border border-quantum-blue/10 p-6">
        <div className="relative h-64">
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-4xl mb-2">🌀</div>
              <p className="text-quantum-blue font-medium">
                {steps[simulationStep].title}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-5 gap-2">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-1 rounded-full ${
                index <= simulationStep
                  ? 'bg-quantum-blue'
                  : 'bg-soft-gray-200'
              }`}
            ></div>
          ))}
        </div>

        <div className="mt-6 text-center">
          <p className={`font-medium ${isDyslexic ? 'font-dyslexia' : ''}`}>
            {soften(steps[simulationStep].title)}
          </p>
          <p className={`text-soft-gray ${isDyslexic ? 'font-dyslexia' : ''}`}>
            {soften(steps[simulationStep].description)}
          </p>
        </div>
      </div>
    </div>
  );
}
