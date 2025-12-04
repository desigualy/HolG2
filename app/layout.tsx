// app/layout.tsx
import type { Metadata } from 'next';
import React from 'react';

import '@/styles/globals.css';
import Providers from './providers';
import AuthSessionProvider from './providers/AuthSessionProvider';

export const metadata: Metadata = {
  title: 'HolidayGo2',
  description:
    'Emotionally-aware travel planning with PantheonOS soulprint support.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900">
        <AuthSessionProvider>
          <Providers>{children}</Providers>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
