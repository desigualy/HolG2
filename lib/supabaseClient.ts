// lib/supabaseClient.ts
// Central Supabase client used across HolidayGo2.com.
// Uses environment variables only – no keys are hard-coded.

import { createClient as createSupabaseClient, SupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // Hard fail in dev so you notice misconfig early; in prod this should never be undefined.
  // eslint-disable-next-line no-console
  console.error(
    '[supabaseClient] Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY'
  );
  // If you want builds to hard-fail on misconfig, uncomment:
  // throw new Error('Supabase environment variables are not set.');
}

// Keep a single browser client instance
let browserClient: SupabaseClient | null = null;

/**
 * createClient
 * Factory used everywhere in the app:
 *   const supabase = createClient();
 */
export function createClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createSupabaseClient(url ?? '', anonKey ?? '');
  }
  return browserClient;
}

// Optional: if any legacy code imports `supabase` directly
export const supabase = createClient();
