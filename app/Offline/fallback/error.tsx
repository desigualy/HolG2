// app/Offline/fallback/error.tsx
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function Error({ error }: { error: Error }) {
  const router = useRouter();

  useEffect(() => {
    // Report to monitoring service
    console.error('OfflineFallback error:', error);
    // Attempt soft recovery
    setTimeout(() => router.refresh(), 5000);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        <h2 className="text-xl mb-4">Sanctuary Temporarily Unavailable</h2>
        <p className="mb-6">
          Our protection systems are self-healing. Please wait or return later.
        </p>
        <button 
          onClick={() => router.refresh()}
          className="px-4 py-2 bg-amber-100 rounded-lg"
        >
          Re-enter Sanctuary
        </button>
      </div>
    </div>
  );
}