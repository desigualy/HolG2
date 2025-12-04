// lib/archiveSearch.ts
'use client';

import { createClient } from '@/lib/supabaseClient';

export type ArchiveSearchResult = {
  id: string;
  title: string;
  date?: string;
  excerpt?: string;
};

export async function fetchArchiveResults(
  query: string,
): Promise<ArchiveSearchResult[]> {
  const trimmed = query?.trim() ?? '';
  if (!trimmed) return [];

  const supabase = createClient();

  try {
    const { data, error } = await supabase
      .from('archive_items')
      .select('id, title, date, excerpt')
      .ilike('search_vector', `%${trimmed}%`)
      .limit(50);

    if (error) {
      console.error('Error fetching archive results:', error);
      throw error;
    }

    return (data as ArchiveSearchResult[]) ?? [];
  } catch (err) {
    console.error('Archive search failure:', err);
    throw err;
  }
}
