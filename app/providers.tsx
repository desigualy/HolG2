'use client';

import React, { type ReactNode } from 'react';

import { SessionProvider } from '@/context/SessionContext';
import { VoiceProvider } from '@/context/VoiceContext';
import { AccessibilityProvider } from '@/context/AccessibilityContext';
import { NeurodiversityProvider } from '@/context/NeurodiversityContext';
import { EmotionalResonanceProvider } from '@/context/EmotionalResonanceContext';
import { SoulprintProvider } from '@/context/SoulprintContext';

interface ProvidersProps {
  children: ReactNode;
}

export default function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <VoiceProvider>
        <AccessibilityProvider>
          <NeurodiversityProvider>
            <EmotionalResonanceProvider>
              <SoulprintProvider>{children}</SoulprintProvider>
            </EmotionalResonanceProvider>
          </NeurodiversityProvider>
        </AccessibilityProvider>
      </VoiceProvider>
    </SessionProvider>
  );
}
