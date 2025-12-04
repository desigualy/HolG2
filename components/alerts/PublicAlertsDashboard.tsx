// components/alerts/PublicAlertsDashboard.tsx
'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import PublicAlertCard from './PublicAlertCard';
import AlertFilters from './AlertFilters';
import AlertSort from './AlertSort';
import { AlertType, AlertSeverity } from '@/types/alerts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SearchIcon } from 'lucide-react';
import { useDebouncedCallback } from 'use-debounce';

export interface PublicAlert {
  id: string;
  title: string;
  description: string;
  affected_areas: string[];
  type: AlertType;
  severity: AlertSeverity;
  issued_at: string;
  // leave room for extra fields without TS whining
  [key: string]: unknown;
}

interface PublicAlertsDashboardProps {
  alerts: PublicAlert[];
  location?: string;
}

export default function PublicAlertsDashboard({
  alerts: initialAlerts,
  location,
}: PublicAlertsDashboardProps) {
  const [alerts, setAlerts] = useState<PublicAlert[]>(initialAlerts);
  const [filteredAlerts, setFilteredAlerts] =
    useState<PublicAlert[]>(initialAlerts);
  const [activeFilters, setActiveFilters] = useState<{
    types: AlertType[];
    severities: AlertSeverity[];
  }>({
    types: [],
    severities: [],
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOption, setSortOption] = useState<'newest' | 'severity'>(
    'newest',
  );

  // Apply filters whenever activeFilters, searchQuery, or sortOption changes
  useEffect(() => {
    let result = [...alerts];

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(alert =>
        [alert.title, alert.description, ...alert.affected_areas]
          .join(' ')
          .toLowerCase()
          .includes(query),
      );
    }

    // Apply type filter
    if (activeFilters.types.length > 0) {
      result = result.filter(alert =>
        activeFilters.types.includes(alert.type),
      );
    }

    // Apply severity filter
    if (activeFilters.severities.length > 0) {
      result = result.filter(alert =>
        activeFilters.severities.includes(alert.severity),
      );
    }

    // Apply sorting
    if (sortOption === 'newest') {
      result.sort(
        (a, b) =>
          new Date(b.issued_at).getTime() -
          new Date(a.issued_at).getTime(),
      );
    } else {
      const severityOrder: Record<AlertSeverity, number> = {
        critical: 4,
        high: 3,
        medium: 2,
        low: 1,
        info: 0,
      };
      result.sort(
        (a, b) =>
          severityOrder[b.severity] - severityOrder[a.severity],
      );
    }

    setFilteredAlerts(result);
  }, [alerts, activeFilters, searchQuery, sortOption]);

  // Match AlertFilters signature: value is string, cast internally to our enums
  const handleFilterChange = (
    filterType: 'types' | 'severities',
    value: string,
  ) => {
    const typedValue = value as AlertType | AlertSeverity;

    setActiveFilters(prev => {
      const currentFilters = [...prev[filterType]] as (
        | AlertType
        | AlertSeverity
      )[];
      const index = currentFilters.indexOf(typedValue);

      if (index >= 0) {
        currentFilters.splice(index, 1);
      } else {
        currentFilters.push(typedValue);
      }

      return {
        ...prev,
        [filterType]:
          filterType === 'types'
            ? (currentFilters as AlertType[])
            : (currentFilters as AlertSeverity[]),
      };
    });
  };

  const handleSearch = useDebouncedCallback((query: string) => {
    setSearchQuery(query);
  }, 300);

  const handleSortChange = (option: 'newest' | 'severity') => {
    setSortOption(option);
  };

  const handleSearchInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleSearch(e.target.value);
  };

  return (
    <div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-4">
        <div className="lg:col-span-1">
          <div className="mb-6 rounded-xl border border-gray-200 bg-white p-5">
            <h3 className="mb-4 font-bold text-gray-900">
              Filter Alerts
            </h3>
            <AlertFilters
              activeFilters={activeFilters}
              onFilterChange={handleFilterChange}
            />
          </div>

          {location && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
              <h3 className="mb-3 font-bold text-emerald-800">
                Your Location
              </h3>
              <p className="mb-4">
                Showing alerts relevant to{' '}
                <strong>{location}</strong>
              </p>
              <Button
                variant="outline"
                className="w-full border-emerald-300 text-emerald-700"
                onClick={() => setAlerts(initialAlerts)}
              >
                Show Global Alerts
              </Button>
            </div>
          )}
        </div>

        <div className="lg:col-span-3">
          <div className="mb-6 flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div className="relative w-full md:w-auto">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <SearchIcon className="h-5 w-5 text-gray-400" />
              </div>
              <Input
                type="text"
                placeholder="Search alerts..."
                className="pl-10"
                onChange={handleSearchInputChange}
              />
            </div>

            <div className="flex w-full gap-3 md:w-auto">
              <AlertSort
                onSortChange={handleSortChange}
                currentSort={sortOption}
              />
            </div>
          </div>

          <div className="space-y-6">
            {filteredAlerts.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 p-8 text-center">
                <h3 className="mb-2 text-xl font-semibold text-emerald-800">
                  No alerts match your filters
                </h3>
                <p className="text-gray-600">
                  Try adjusting your filters or search to see relevant
                  alerts
                </p>
              </div>
            ) : (
              filteredAlerts.map(alert => (
                <PublicAlertCard
                  key={alert.id}
                  alert={alert}
                  isRelevant={
                    location
                      ? alert.affected_areas.some((area: string) =>
                          area
                            .toLowerCase()
                            .includes(location.toLowerCase()),
                        )
                      : false
                  }
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
