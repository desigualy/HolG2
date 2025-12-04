// app/ClientProviders.tsx
'use client';

import React from 'react';

import { SessionProvider } from '@/context/SessionContext';
import { SoulprintProvider } from '@/context/SoulprintContext';
import { VoiceProvider } from '@/context/VoiceContext';

interface ClientProvidersProps {
  children: React.ReactNode;
}

/**
 * Global client-side providers for HolidayGo2.
 *
 * This wraps the app with:
 * - SessionProvider (auth + emotional session state)
 * - SoulprintProvider (soulprint identity + events)
 * - VoiceProvider (voice control / accessibility)
 *
 * By centralising them here and mounting from the root layout,
 * we ensure hooks like useSession, useSoulprint and useVoiceControl
 * are always inside their corresponding providers, including
 * during prerender and static export.
 */
export function ClientProviders({ children }: ClientProvidersProps) {
  return (
    <SessionProvider>
      <SoulprintProvider>
        <VoiceProvider>{children}</VoiceProvider>
      </SoulprintProvider>
    </SessionProvider>
  );
}
