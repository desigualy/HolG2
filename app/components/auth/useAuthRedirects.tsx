'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Small helper hook to redirect after successful authentication.
 * Reads a `redirectTo` query param and pushes the router there,
 * falling back to '/'.
 */
export function useAuthRedirects(trigger: boolean) {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (!trigger) return;
    const redirectTo = searchParams.get('redirectTo') || '/';
    router.push(redirectTo);
  }, [trigger, router, searchParams]);
}
