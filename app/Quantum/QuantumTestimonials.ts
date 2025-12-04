// app/Quantum/QuantumTestimonials.ts
'use client';

import * as React from 'react';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';

interface QuantumTestimonial {
  name: string;
  role: string;
  quote: string;
}

const TESTIMONIALS: QuantumTestimonial[] = [
  {
    name: 'Amira',
    role: 'Frequent solo traveller',
    quote:
      'Seeing my stress line creep up mid-search nudged me to pause, breathe and come back later. I still booked the same trip, just from a calmer place.',
  },
  {
    name: 'Lewis',
    role: 'Remote-working parent',
    quote:
      'Quantum Heal stopped me doom-scrolling routes at 1 a.m. The gentle “mind is tired” prompt was enough to close the laptop and try again in the morning.',
  },
  {
    name: 'Priya',
    role: 'Travel coordinator',
    quote:
      'The emotional vitals help me spot when I’m overloaded comparing too many options. It feels like a quiet co-pilot reminding me when I’m over-optimising.',
  },
];

const QuantumTestimonials = (): React.ReactElement => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const soften = (text: string) => applyToneSofteners(text, currentLoad);

  const nameClass =
    'text-sm font-semibold text-soft-primary ' +
    (isDyslexic ? 'font-dyslexia' : '');
  const roleClass =
    'text-[11px] uppercase tracking-wide text-soft-gray ' +
    (isDyslexic ? 'font-dyslexia' : '');
  const quoteClass =
    'text-xs text-soft-gray leading-relaxed ' +
    (isDyslexic ? 'font-dyslexia' : '');

  return React.createElement(
    EmotionalCard as any,
    { title: soften('How travellers use Quantum Heal') },
    React.createElement(
      'div',
      { className: 'p-6 grid gap-4 md:grid-cols-3' },
      TESTIMONIALS.map((item, index) =>
        React.createElement(
          'div',
          {
            key: index,
            className:
              'rounded-2xl border border-soft-gray-100 bg-soft-background/60 p-4 space-y-2',
          },
          [
            React.createElement(
              'div',
              { key: 'head', className: 'space-y-0.5' },
              [
                React.createElement(
                  'div',
                  { key: 'name', className: nameClass },
                  soften(item.name),
                ),
                React.createElement(
                  'div',
                  { key: 'role', className: roleClass },
                  soften(item.role),
                ),
              ],
            ),
            React.createElement(
              'p',
              { key: 'quote', className: quoteClass },
              '“' + soften(item.quote) + '”',
            ),
          ],
        ),
      ),
    ),
  );
};

export { QuantumTestimonials };
export default QuantumTestimonials;
