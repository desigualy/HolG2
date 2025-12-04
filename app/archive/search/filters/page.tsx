// app/Archive/search/filters/page.tsx
// 'use server'; // removed – page is already a server component

import { createClient } from '@/lib/supabase/server';
import { getCurrentUserSession } from '@/lib/auth/session';
import { redirect } from 'next/navigation';
import ArchiveFilters from '@/components/archive/ArchiveFilters';
import { fetchArchiveFilterOptions } from '@/services/archive/filterService';
import { Metadata } from 'next';
import { cookies } from 'next/headers';
import CognitiveLoadReducer from '@/components/accessibility/CognitiveLoadReducer';

// Loosen prop typing since we're passing an extra runtime prop
const CognitiveLoadReducerAny: any = CognitiveLoadReducer;

export const metadata: Metadata = {
  title: 'Advanced Search Filters | HolidayGo2 Archive',
  description: 'Refine your search through our travel archive with powerful filters',
};

export default async function ArchiveFiltersPage() {
  const session = await getCurrentUserSession();
  if (!session) redirect('/login?returnUrl=/Archive/search/filters');

  const cookieStore = cookies();
  const cognitiveLevel = cookieStore.get('cognitiveLevel')?.value || '0';

  const filterOptions = await fetchArchiveFilterOptions();

  return (
    <div className="bg-gradient-to-b from-emerald-50 to-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-emerald-900">Advanced Search Filters</h1>
            <p className="text-lg text-gray-600 mt-2">
              Refine your search through our travel archive
            </p>
          </div>
          <CognitiveLoadReducerAny initialLevel={parseInt(cognitiveLevel, 10)} />
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-emerald-100">
          <ArchiveFilters filterOptions={filterOptions} />

          <div className="mt-12 pt-8 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Ready to explore?</h3>
                <p className="text-gray-600">
                  Apply your filters to discover curated travel experiences
                </p>
              </div>
              <div className="flex gap-3">
                <form action="/Archive/search/results" method="GET">
                  <button
                    type="submit"
                    className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-medium"
                  >
                    Apply Filters &amp; Search
                  </button>
                </form>
                <form action="/Archive/search" method="GET">
                  <button
                    type="submit"
                    className="px-6 py-3 border border-emerald-300 text-emerald-700 rounded-lg hover:bg-emerald-50 transition-colors font-medium"
                  >
                    Back to Simple Search
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 bg-emerald-50 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-emerald-800 mb-4">Search Tips</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-emerald-200">
              <h4 className="font-bold text-emerald-700 mb-3">Date Flexibility</h4>
              <p className="text-gray-600 mb-4">
                Use the date range filters to find deals within your travel window
              </p>
              <div className="text-sm text-gray-500">
                Tip: Select &quot;Flexible Dates&quot; for more options
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-emerald-200">
              <h4 className="font-bold text-emerald-700 mb-3">Destination Types</h4>
              <p className="text-gray-600 mb-4">
                Filter by destination characteristics like beaches, mountains, or cities
              </p>
              <div className="text-sm text-gray-500">
                Tip: Combine multiple types for unique combinations
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl border border-emerald-200">
              <h4 className="font-bold text-emerald-700 mb-3">Activity Focus</h4>
              <p className="text-gray-600 mb-4">
                Narrow results by your preferred activities and experiences
              </p>
              <div className="text-sm text-gray-500">
                Tip: Try selecting 2–3 primary activities you enjoy
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
