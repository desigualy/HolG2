// app/Quantum/QuantumSecurity.tsx
'use client';

import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import EmotionalCard from '@/components/ui/EmotionalCard';

interface QuantumSecurityProps {
  cognitiveLoad: number;
}

export default function QuantumSecurity({ cognitiveLoad }: QuantumSecurityProps) {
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
    <EmotionalCard>
      <div className="p-6">
        <h2
          className={`text-xl font-gentle mb-4 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften('Quantum-Safe Security')}
        </h2>

        <p
          className={`text-soft-gray mb-4 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          {soften(
            'Our quantum computing platform uses post-quantum cryptography to protect your data against future quantum-based attacks:'
          )}
        </p>

        <ul
          className={`space-y-2 mb-6 ${
            isDyslexic ? 'font-dyslexia' : ''
          }`}
        >
          <li className="flex items-start">
            <span className="text-quantum-blue mr-2">•</span>
            {soften(
              'Quantum Key Distribution (QKD) for ultra-secure communication'
            )}
          </li>
          <li className="flex items-start">
            <span className="text-quantum-blue mr-2">•</span>
            {soften(
              'Lattice-based encryption resistant to quantum attacks'
            )}
          </li>
          <li className="flex items-start">
            <span className="text-quantum-blue mr-2">•</span>
            {soften(
              'Zero-knowledge proofs for private data verification'
            )}
          </li>
        </ul>

        <div className="bg-quantum-blue/5 p-4 rounded-lg border border-quantum-blue/10">
          <p
            className={`text-sm ${
              isDyslexic ? 'font-dyslexia' : ''
            }`}
          >
            {soften(
              'Your travel data remains secure today and in the quantum future. We comply with global data protection regulations.'
            )}
          </p>
        </div>
      </div>
    </EmotionalCard>
  );
}
