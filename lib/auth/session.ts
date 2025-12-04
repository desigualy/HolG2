'use server';

import { createClient } from '@/lib/supabase/server';
import type { Session } from '@supabase/supabase-js';

/**
 * Returns the currently authenticated user session for the
 * standard user-facing side of HolidayGo2.
 */
export async function getCurrentUserSession(): Promise<Session | null> {
  const supabase = createClient();

  const { data, error } = await supabase.auth.getSession();

  if (error) {
    console.error('Error getting current user session:', error);
    return null;
  }

  return data.session ?? null;
}
