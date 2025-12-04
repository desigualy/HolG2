// utils/supabase/client.ts

import { createClient as createSupabaseClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Centralised Supabase client creator.
 *
 * This is intentionally simple and safe:
 *  - Uses public URL + anon key from NEXT_PUBLIC_* env vars.
 *  - Reuses a singleton client per runtime to avoid excessive connections.
 *  - Throws a clear error if configuration is missing.
 */

let cachedClient: SupabaseClient | null = null;

export function createClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      '[supabase] NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set to create a Supabase client.'
    );
  }

  cachedClient = createSupabaseClient(url, anonKey);
  return cachedClient;
}

export default createClient;
