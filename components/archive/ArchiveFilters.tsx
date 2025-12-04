// components/archive/ArchiveFilters.tsx
'use client';

import { useState } from 'react';
import type { ArchiveFilters as ArchiveFilterOptions } from '@/types/archive';
import FilterSection from '@/components/archive/FilterSection';
import PriceRangeFilter from '@/components/archive/PriceRangeFilter';
import DateRangeFilter from '@/components/archive/DateRangeFilter';
import TravelerTypeFilter from '@/components/archive/TravelerTypeFilter';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface ArchiveFiltersProps {
  filterOptions: ArchiveFilterOptions;
}

export default function ArchiveFilters({ filterOptions }: ArchiveFiltersProps) {
  const [activeSections, setActiveSections] = useState<Record<string, boolean>>({
    destinations: true,
    dates: true,
    price: true,
    travelers: true,
    types: true,
    activities: true,
    amenities: true,
  });

  const toggleSection = (section: string) => {
    setActiveSections(prev => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div>
          <FilterSection
            title="Destinations"
            isOpen={activeSections.destinations}
            onToggle={() => toggleSection('destinations')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filterOptions.countries.map((country: string) => (
                <div key={country} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`country-${country}`}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label
                    htmlFor={`country-${country}`}
                    className="ml-3 text-gray-700"
                  >
                    {country}
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>

          <FilterSection
            title="Travel Dates"
            isOpen={activeSections.dates}
            onToggle={() => toggleSection('dates')}
          >
            <DateRangeFilter />
          </FilterSection>

          <FilterSection
            title="Price Range"
            isOpen={activeSections.price}
            onToggle={() => toggleSection('price')}
          >
            <PriceRangeFilter minPrice={0} maxPrice={5000} currency="USD" />
          </FilterSection>
        </div>

        <div>
          <FilterSection
            title="Traveler Types"
            isOpen={activeSections.travelers}
            onToggle={() => toggleSection('travelers')}
          >
            <TravelerTypeFilter options={filterOptions.travelerTypes} />
          </FilterSection>

          <FilterSection
            title="Deal Types"
            isOpen={activeSections.types}
            onToggle={() => toggleSection('types')}
          >
            <div className="space-y-3">
              {filterOptions.dealTypes.map((dealType: string) => (
                <div key={dealType} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`deal-${dealType}`}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label
                    htmlFor={`deal-${dealType}`}
                    className="ml-3 text-gray-700"
                  >
                    {dealType}
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>

          <FilterSection
            title="Activities"
            isOpen={activeSections.activities}
            onToggle={() => toggleSection('activities')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filterOptions.activities.map((activity: string) => (
                <div key={activity} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`activity-${activity}`}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label
                    htmlFor={`activity-${activity}`}
                    className="ml-3 text-gray-700"
                  >
                    {activity}
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>

          <FilterSection
            title="Amenities"
            isOpen={activeSections.amenities}
            onToggle={() => toggleSection('amenities')}
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filterOptions.amenities.map((amenity: string) => (
                <div key={amenity} className="flex items-center">
                  <input
                    type="checkbox"
                    id={`amenity-${amenity}`}
                    className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <label
                    htmlFor={`amenity-${amenity}`}
                    className="ml-3 text-gray-700"
                  >
                    {amenity}
                  </label>
                </div>
              ))}
            </div>
          </FilterSection>
        </div>
      </div>

      <div className="flex flex-wrap gap-3 pt-4">
        <Button
          variant="outline"
          className="border-emerald-300 text-emerald-700"
        >
          Reset All Filters
        </Button>
        <Button
          variant="outline"
          className="border-emerald-300 text-emerald-700"
        >
          Save Filter Preset
        </Button>
      </div>
    </div>
  );
}
