// components/alerts/PublicAlertCard.tsx
import { useState } from 'react';
import { AlertSeverity } from '@/types/alerts';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import AlertTypeBadge from './AlertTypeBadge';
import AlertSeverityIndicator from './AlertSeverityIndicator';
import { formatDate } from '@/utils/date';

export interface PublicAlert {
  id: string;
  title: string;
  description: string;
  affected_areas: string[];
  type: string; // raw type from API
  severity: AlertSeverity;
  issued_at: string;
  source?: string;
  actions?: string[];
  link?: string;
  // extra fields allowed
  [key: string]: unknown;
}

interface PublicAlertCardProps {
  alert: PublicAlert;
  isRelevant?: boolean;
}

// Map arbitrary alert.type strings to the four badge variants
const mapAlertTypeToBadgeType = (
  type: string,
): 'info' | 'success' | 'warning' | 'error' => {
  const t = type.toLowerCase();

  if (t.includes('success') || t.includes('resolved') || t.includes('clear')) {
    return 'success';
  }

  if (
    t.includes('warn') ||
    t.includes('caution') ||
    t.includes('advisory') ||
    t.includes('watch')
  ) {
    return 'warning';
  }

  if (
    t.includes('error') ||
    t.includes('critical') ||
    t.includes('severe') ||
    t.includes('emergency') ||
    t.includes('red')
  ) {
    return 'error';
  }

  // default fallback
  return 'info';
};

export default function PublicAlertCard({
  alert,
  isRelevant,
}: PublicAlertCardProps) {
  const [expanded, setExpanded] = useState(false);

  const severityColors: Record<AlertSeverity, string> = {
    critical: 'bg-red-50 border-red-200',
    high: 'bg-orange-50 border-orange-200',
    medium: 'bg-yellow-50 border-yellow-200',
    low: 'bg-blue-50 border-blue-200',
    info: 'bg-emerald-50 border-emerald-200',
  };

  const dateString = formatDate(alert.issued_at);
  const badgeType = mapAlertTypeToBadgeType(alert.type);

  return (
    <div
      className={cn(
        'relative rounded-xl border p-6 transition-all duration-300',
        severityColors[alert.severity],
        isRelevant ? 'ring-2 ring-emerald-200 ring-offset-2' : '',
      )}
    >
      {isRelevant && (
        <div className="absolute -right-3 -top-3 flex items-center rounded-full bg-emerald-500 px-3 py-1 text-sm font-medium text-white">
          <MapPin className="mr-1 h-4 w-4" />
          Relevant to you
        </div>
      )}

      <div className="flex flex-col justify-between gap-4 sm:flex-row">
        <div className="flex-1">
          <div className="flex items-start gap-3">
            {/* Prop type for AlertSeverityIndicator is mismatched; cast props to any */}
            <AlertSeverityIndicator
              {...({ severity: alert.severity } as any)}
            />
            <div>
              <h3 className="mb-1 flex items-center gap-2 text-lg font-bold text-gray-900">
                {alert.title}
                <AlertTypeBadge type={badgeType} />
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                <span>{dateString}</span>
                {alert.source && <span>Issued by: {alert.source}</span>}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setExpanded(prev => !prev)}
            className="text-gray-500 hover:bg-white"
          >
            {expanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          <div className="prose prose-emerald max-w-none">
            <p className="text-gray-700">{alert.description}</p>

            {alert.affected_areas.length > 0 && (
              <div className="mt-4">
                <h4 className="mb-2 flex items-center font-medium text-gray-900">
                  <MapPin className="mr-2 h-5 w-5 text-emerald-600" />
                  Affected Areas:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {alert.affected_areas.map((area: string) => (
                    <span
                      key={area}
                      className="rounded-full border border-gray-300 bg-white px-3 py-1 text-sm"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {alert.actions && alert.actions.length > 0 && (
              <div className="mt-4 rounded-lg border border-gray-200 bg-white p-4">
                <h4 className="mb-2 font-bold text-gray-900">
                  Recommended Actions:
                </h4>
                <ul className="list-disc space-y-1 pl-5">
                  {alert.actions.map((action: string, i: number) => (
                    <li key={i} className="text-gray-700">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {alert.link && (
              <div className="mt-4">
                <Button
                  variant="outline"
                  className="border-emerald-300 text-emerald-700"
                  onClick={() =>
                    window.open(
                      alert.link as string,
                      '_blank',
                      'noopener,noreferrer',
                    )
                  }
                >
                  View Official Advisory
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
