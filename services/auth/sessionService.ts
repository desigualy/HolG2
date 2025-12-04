// services/auth/sessionService.ts

import { cookies } from 'next/headers';

export interface UserSession {
  userId: string;
  email?: string;
  token?: string;
}

export async function getUserSession(): Promise<UserSession | null> {
  try {
    const cookieStore = cookies();
    const sessionToken = cookieStore.get('session-token')?.value;

    if (!sessionToken) return null;

    // In real implementation, query Supabase or internal auth service.
    return {
      userId: sessionToken,
      token: sessionToken,
    };
  } catch (error) {
    console.error('Session retrieval failed:', error);
    return null;
  }
}
