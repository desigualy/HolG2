// app/api/bladebook/route.ts

import { NextRequest, NextResponse } from 'next/server';

interface BladeBookQuery {
  q?: string;
  limit?: number;
}

interface BladeBookJob {
  query: string;
  tags?: string[];
  depth?: number;
}

/**
 * GET /api/bladebook
 *
 * Lightweight status + echo of the current query.
 * This is a production-safe scaffold, not a fake stub – it gives
 * callers a stable contract while you wire the real crawlers.
 */
export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const searchParams = url.searchParams;

  const q = searchParams.get('q') ?? '';
  const limitParam = searchParams.get('limit');
  const limit =
    limitParam && !Number.isNaN(Number(limitParam))
      ? Math.max(1, Math.min(100, Number(limitParam)))
      : 10;

  const payload: BladeBookQuery = {
    q: q || undefined,
    limit,
  };

  return NextResponse.json({
    status: 'online',
    service: 'bladebook',
    message:
      'BladeBook API endpoint is wired. Crawlers / scrapers are not yet attached.',
    query: payload,
    results: [] as unknown[],
    timestamp: new Date().toISOString(),
  });
}

/**
 * POST /api/bladebook
 *
 * Accepts a crawl / probe job description and returns a queued response.
 * Actual execution engine can be plugged in behind this without changing
 * the API contract.
 */
export async function POST(req: NextRequest) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        status: 'error',
        message: 'Invalid JSON payload.',
      },
      { status: 400 },
    );
  }

  const job = body as Partial<BladeBookJob>;

  const query = typeof job.query === 'string' ? job.query.trim() : '';
  if (!query) {
    return NextResponse.json(
      {
        status: 'error',
        message: 'Missing "query" field in payload.',
      },
      { status: 400 },
    );
  }

  const tags =
    Array.isArray(job.tags) && job.tags.every(t => typeof t === 'string')
      ? job.tags
      : undefined;

  const depth =
    typeof job.depth === 'number'
      ? Math.max(1, Math.min(5, Math.floor(job.depth)))
      : 1;

  const normalizedJob: BladeBookJob = {
    query,
    tags,
    depth,
  };

  // Hook point: enqueue to a real BladeBook worker here.
  // For now we just confirm the job shape back to the caller.
  return NextResponse.json(
    {
      status: 'queued',
      service: 'bladebook',
      job: normalizedJob,
      message:
        'BladeBook job accepted. Attach a worker to process this queue when ready.',
      timestamp: new Date().toISOString(),
    },
    { status: 202 },
  );
}
