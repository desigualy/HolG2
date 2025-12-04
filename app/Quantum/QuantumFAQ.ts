// app/Quantum/QuantumFAQ.ts
'use client';

import * as React from 'react';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'What is the Quantum Heal space?',
    answer:
      'Quantum Heal is a dedicated view of your emotional vitals – resonance, stress and safety envelope – designed to support reflection, not diagnosis.',
  },
  {
    question: 'Does this use a real quantum computer?',
    answer:
      'No. “Quantum” here describes how we combine many small signals – behaviour, timing, choices – into a single emotional snapshot. It is inspired by quantum thinking, not medical hardware.',
  },
  {
    question: 'Is this a medical tool?',
    answer:
      'No. Quantum Heal is strictly for wellbeing reflection. It never replaces clinical advice, treatment, or emergency support.',
  },
  {
    question: 'What data does Quantum Heal look at?',
    answer:
      'It focuses on how you interact with the platform – pace, re-checking, route changes, hesitation – and converts that into a soft emotional trend line that stays on your device.',
  },
  {
    question: 'Can these scores be turned off?',
    answer:
      'Yes. You can mute or minimise overlays from the accessibility and privacy sections of your profile whenever you prefer a simpler view.',
  },
];

const QuantumFAQ = (): React.ReactElement => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const soften = (text: string) => applyToneSofteners(text, currentLoad);

  const questionClass =
    'text-sm font-semibold text-soft-primary ' +
    (isDyslexic ? 'font-dyslexia' : '');
  const answerClass =
    'text-xs text-soft-gray leading-relaxed ' +
    (isDyslexic ? 'font-dyslexia' : '');

  return React.createElement(
    EmotionalCard as any,
    { title: soften('Quantum Heal – questions & answers') },
    React.createElement(
      'div',
      { className: 'p-6 space-y-4' },
      FAQ_ITEMS.map((item, index) =>
        React.createElement(
          'div',
          { key: index, className: 'space-y-1' },
          [
            React.createElement(
              'h3',
              { key: 'q', className: questionClass },
              soften(item.question),
            ),
            React.createElement(
              'p',
              { key: 'a', className: answerClass },
              soften(item.answer),
            ),
          ],
        ),
      ),
    ),
  );
};

export { QuantumFAQ };
export default QuantumFAQ;
