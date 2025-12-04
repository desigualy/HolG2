// services/bladebook.ts
//
// BladeBook service layer.
//
// Thin, production-safe wrapper around the BladeBook API routes:
//  - GET  /api/bladebook/entries   → list stored entries
//  - GET  /api/bladebook           → status/echo of current query (not used here)
//  - POST /api/bladebook           → queue a BladeBook job
//
// No mock data. If the underlying API returns nothing, you get empty
// arrays or a clear error payload – never a fake success.

export interface BladeBookEntry {
  id?: string;
  title?: string;
  url?: string;
  snippet?: string;
  tags?: string[];
  createdAt?: string;
  [key: string]: unknown;
}

export interface BladeBookJob {
  query: string;
  tags?: string[];
  depth?: number;
}

export interface BladeBookSearchResponse {
  status: string;
  service: string;
  job: BladeBookJob;
  message: string;
  timestamp: string;
}

export interface SubmitBladeBookEntryInput {
  query: string;
  tags?: string[];
  depth?: number;
}

type JsonLike = any;

async function safeJson(res: Response): Promise<JsonLike | null> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/**
 * Fetch all BladeBook entries currently exposed by the
 * `/api/bladebook/entries` endpoint.
 */
export async function fetchBladeBookStories(
  signal?: AbortSignal,
): Promise<BladeBookEntry[]> {
  if (typeof fetch === 'undefined') {
    return [];
  }

  try {
    const res = await fetch('/api/bladebook/entries', {
      method: 'GET',
      cache: 'no-store',
      signal,
    });

    if (!res.ok) {
      console.warn(
        '[bladebookService] Non-OK response fetching entries:',
        res.status,
      );
      return [];
    }

    const data = await safeJson(res);
    const entries =
      data && Array.isArray((data as any).entries)
        ? (data as any).entries
        : [];

    return entries as BladeBookEntry[];
  } catch (error) {
    console.error(
      '[bladebookService] Failed to fetch BladeBook entries',
      error,
    );
    return [];
  }
}

/**
 * Convenience helper: fetch all entries and return the one
 * whose id matches, if present.
 */
export async function fetchBladeBookEntry(
  id: string,
  signal?: AbortSignal,
): Promise<BladeBookEntry | null> {
  if (!id) return null;
  const entries = await fetchBladeBookStories(signal);
  return (
    entries.find((entry) => {
      const entryId =
        (entry as any).id ??
        (entry as any).slug ??
        (entry as any).url ??
        null;
      return typeof entryId === 'string' && entryId === id;
    }) ?? null
  );
}

/**
 * Queue a BladeBook job through the `/api/bladebook` endpoint.
 * This does not execute scraping itself – it simply forwards the
 * request to the API which will enqueue it for a real worker later.
 */
export async function submitBladeBookEntry(
  input: SubmitBladeBookEntryInput,
  signal?: AbortSignal,
): Promise<BladeBookSearchResponse> {
  const job: BladeBookJob = {
    query: input.query,
    tags: input.tags,
    depth: input.depth,
  };

  if (typeof fetch === 'undefined') {
    return {
      status: 'error',
      service: 'bladebook',
      job,
      message:
        'BladeBook job could not be queued in this runtime (fetch unavailable).',
      timestamp: new Date().toISOString(),
    };
  }

  try {
    const res = await fetch('/api/bladebook', {
      method: 'POST',
      cache: 'no-store',
      signal,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(job),
    });

    const data = await safeJson(res);

    if (!res.ok || !data) {
      const message =
        (data && typeof data.message === 'string'
          ? data.message
          : 'BladeBook job could not be queued.') as string;

      return {
        status: 'error',
        service: 'bladebook',
        job,
        message,
        timestamp: new Date().toISOString(),
      };
    }

    return {
      status:
        typeof data.status === 'string' ? data.status : 'queued',
      service:
        typeof data.service === 'string' ? data.service : 'bladebook',
      job: {
        query: data.job?.query ?? job.query,
        tags: data.job?.tags ?? job.tags,
        depth: data.job?.depth ?? job.depth,
      },
      message:
        typeof data.message === 'string'
          ? data.message
          : 'BladeBook job accepted.',
      timestamp:
        typeof data.timestamp === 'string'
          ? data.timestamp
          : new Date().toISOString(),
    };
  } catch (error) {
    console.error(
      '[bladebookService] Failed to submit BladeBook job',
      error,
    );
    return {
      status: 'error',
      service: 'bladebook',
      job,
      message:
        'Unexpected error while queuing BladeBook job. Check logs for details.',
      timestamp: new Date().toISOString(),
    };
  }
}

export default {
  fetchBladeBookEntry,
  fetchBladeBookStories,
  submitBladeBookEntry,
};
