// components/alerts/AlertFilters.tsx
'use client';

import { AlertType, AlertSeverity } from '@/types/alerts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AlertFiltersProps {
  activeFilters: {
    types: AlertType[];
    severities: AlertSeverity[];
  };
  onFilterChange: (filterType: 'types' | 'severities', value: string) => void;
}

const filterOptions = {
  types: [
    { id: 'weather', label: 'Weather' },
    { id: 'security', label: 'Security' },
    { id: 'health', label: 'Health' },
    { id: 'transport', label: 'Transport' },
    { id: 'immigration', label: 'Immigration' },
    { id: 'general', label: 'General' }
  ],
  severities: [
    { id: 'critical', label: 'Critical' },
    { id: 'high', label: 'High' },
    { id: 'medium', label: 'Medium' },
    { id: 'low', label: 'Low' },
    { id: 'info', label: 'Information' }
  ]
};

export default function AlertFilters({ activeFilters, onFilterChange }: AlertFiltersProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <h3 className="font-bold text-gray-900 mb-4">Filter Alerts</h3>

      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">By Type</h4>
          <div className="flex flex-wrap gap-2">
            {filterOptions.types.map(type => {
              const isActive = activeFilters.types.includes(type.id as AlertType);

              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => onFilterChange('types', type.id)}
                  className="focus:outline-none"
                >
                  <Badge
                    // Badge variants: "default" | "admin" | "agentTag" | "success" | "warning" | "destructive"
                    // We use the tag-style base and control colors via className.
                    variant="agentTag"
                    className={cn(
                      'cursor-pointer',
                      isActive
                        ? 'bg-emerald-100 text-emerald-700 border-emerald-300'
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    )}
                  >
                    {type.label}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">By Severity</h4>
          <div className="flex flex-wrap gap-2">
            {filterOptions.severities.map(severity => {
              const isActive = activeFilters.severities.includes(severity.id as AlertSeverity);

              return (
                <button
                  key={severity.id}
                  type="button"
                  onClick={() => onFilterChange('severities', severity.id)}
                  className="focus:outline-none"
                >
                  <Badge
                    variant="agentTag"
                    className={cn(
                      'cursor-pointer',
                      isActive
                        ? getSeverityClass(severity.id as AlertSeverity)
                        : 'bg-gray-100 text-gray-700 border-gray-300'
                    )}
                  >
                    {severity.label}
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <Button
            variant="ghost"
            className="text-emerald-700 hover:bg-emerald-50 w-full"
            onClick={() => {
              onFilterChange('types', 'reset');
              onFilterChange('severities', 'reset');
            }}
          >
            Clear All Filters
          </Button>
        </div>
      </div>
    </div>
  );
}

function getSeverityClass(severity: AlertSeverity): string {
  const classes: Record<AlertSeverity, string> = {
    critical: 'bg-red-100 text-red-700 border-red-300',
    high: 'bg-orange-100 text-orange-700 border-orange-300',
    medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    low: 'bg-blue-100 text-blue-700 border-blue-300',
    info: 'bg-emerald-100 text-emerald-700 border-emerald-300'
  };
  return classes[severity];
}
