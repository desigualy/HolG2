// lib/supabase/server.ts

import { createClient as createSupabaseClient } from '@supabase/supabase-js';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey && process.env.NODE_ENV !== 'test') {
  // eslint-disable-next-line no-console
  console.warn(
    '[supabase/server] Supabase URL or anon key missing – admin/services calls may fail.'
  );
}

export function createClient() {
  if (!url || !anonKey) {
    throw new Error('Supabase environment variables are not configured.');
  }

  return createSupabaseClient(url, anonKey, {
    auth: {
      persistSession: false
    }
  });
}
