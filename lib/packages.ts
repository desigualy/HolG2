// lib/packages.ts

import { createClient } from '@/lib/supabase/server';

export type TravelPackage = {
  id: string;
  slug?: string | null;
  name: string;
  description?: string | null;
  price: number;
  currency: string;
  duration_days?: number | null;
  highlights?: string[] | null;
  includes?: string[] | null;
  excludes?: string[] | null;
  rating?: number | null;
  created_at?: string;
  updated_at?: string;
  // any extra flexible metadata
  meta?: Record<string, any> | null;
};

/**
 * Fetch a single package by ID.
 * `tone` is accepted so the API route can pass the emotional tone through
 * (you can use it later for logging / AB tweaks if you want).
 */
export async function getPackageDetails(
  packageId: string,
  tone?: string,
): Promise<TravelPackage | null> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('packages')
    .select(
      `
      id,
      slug,
      name,
      description,
      price,
      currency,
      duration_days,
      highlights,
      includes,
      excludes,
      rating,
      created_at,
      updated_at,
      meta
    `,
    )
    .eq('id', packageId)
    .single();

  if (error) {
    // If it's just "no rows", return null so the route can send 404
    if ((error as any).code === 'PGRST116' || error.message?.includes('No rows')) {
      return null;
    }

    console.error('getPackageDetails error:', error, 'tone:', tone);
    throw error;
  }

  // Ensure we always return in the expected shape
  return {
    id: data.id,
    slug: data.slug ?? null,
    name: data.name,
    description: data.description ?? null,
    price: data.price,
    currency: data.currency,
    duration_days: data.duration_days ?? null,
    highlights: data.highlights ?? null,
    includes: data.includes ?? null,
    excludes: data.excludes ?? null,
    rating: data.rating ?? null,
    created_at: data.created_at,
    updated_at: data.updated_at,
    meta: data.meta ?? null,
  };
}
