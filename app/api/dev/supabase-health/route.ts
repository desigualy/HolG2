// app/api/dev/supabase-health/route.ts
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'edge';

function getServiceClient() {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error(
      'Supabase service client misconfigured: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing'
    );
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false,
    },
  });
}

export async function GET() {
  try {
    const supabase = getServiceClient();

    // 1. Simple connectivity probe
    const { error: pingError } = await supabase.rpc('version').select().single().catch(() => ({
      error: null,
    }));

    // 2. Try to read from a known application table
    const { data, error } = await supabase
      .from('agent_sessions') // adjust if your real table name differs
      .select('id, meta_agent_id, created_at')
      .limit(1);

    if (error) {
      return NextResponse.json(
        {
          ok: false,
          stage: 'query-agent-sessions',
          error: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      supabaseUrl: process.env.SUPABASE_URL,
      pingError: pingError?.message ?? null,
      sampleRow: data?.[0] ?? null,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        ok: false,
        stage: 'init',
        error: err?.message ?? String(err),
      },
      { status: 500 }
    );
  }
}
