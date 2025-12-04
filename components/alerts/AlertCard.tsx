// components/alerts/AlertCard.tsx
import { useState } from 'react';
import { Eye, EyeOff, ChevronDown, ChevronUp } from 'lucide-react';

import { Alert, AlertSeverity, AlertType } from '@/types/alerts';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import AlertTypeBadge from './AlertTypeBadge';
import AlertSeverityIndicator from './AlertSeverityIndicator';
import { formatDate } from '@/utils/date';

interface AlertCardProps {
  alert: Alert;
  simplificationLevel: number;
  onToggleRead: (id: string) => void;
}

// AlertTypeBadge expects one of: "info" | "success" | "warning" | "error"
type BadgeType = 'info' | 'success' | 'warning' | 'error';

function mapAlertTypeToBadgeType(type: AlertType): BadgeType {
  switch (type) {
    case 'weather':
      return 'warning';
    case 'security':
      return 'error';
    case 'health':
      return 'error';
    case 'transport':
      return 'warning';
    case 'immigration':
      return 'info';
    case 'general':
    default:
      return 'info';
  }
}

// AlertSeverityIndicator expects level: "high" | "medium" | "low"
type IndicatorLevel = 'high' | 'medium' | 'low';

function mapSeverityToIndicatorLevel(severity: AlertSeverity): IndicatorLevel {
  switch (severity) {
    case 'critical':
      return 'high';
    case 'high':
      return 'high';
    case 'medium':
      return 'medium';
    case 'low':
      return 'low';
    case 'info':
    default:
      return 'low';
  }
}

export default function AlertCard({
  alert,
  simplificationLevel,
  onToggleRead
}: AlertCardProps) {
  const [expanded, setExpanded] = useState(false);

  const severityColors: Record<AlertSeverity, string> = {
    critical: 'bg-red-50 border-red-200',
    high: 'bg-orange-50 border-orange-200',
    medium: 'bg-yellow-50 border-yellow-200',
    low: 'bg-blue-50 border-blue-200',
    info: 'bg-emerald-50 border-emerald-200'
  };

  const dateString = formatDate(alert.issued_at);

  return (
    <div
      className={cn(
        'rounded-xl border p-6 transition-all duration-300',
        severityColors[alert.severity],
        alert.unread ? 'ring-2 ring-offset-2 ring-opacity-30' : '',
        alert.severity === 'critical' && alert.unread ? 'ring-red-400' : '',
        alert.severity === 'high' && alert.unread ? 'ring-orange-400' : '',
        alert.severity === 'medium' && alert.unread ? 'ring-yellow-400' : '',
        alert.severity === 'low' && alert.unread ? 'ring-blue-400' : '',
        alert.severity === 'info' && alert.unread ? 'ring-emerald-400' : ''
      )}
    >
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-start gap-3">
            <AlertSeverityIndicator level={mapSeverityToIndicatorLevel(alert.severity)} />
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
                {alert.title}
                {simplificationLevel < 2 && (
                  <AlertTypeBadge type={mapAlertTypeToBadgeType(alert.type)} />
                )}
              </h3>

              <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600">
                <span>{dateString}</span>
                {simplificationLevel < 1 && (
                  <span>Issued by: {alert.source}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onToggleRead(alert.id)}
            className="text-gray-500 hover:bg-white"
          >
            {alert.unread ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setExpanded(!expanded)}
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

      {(expanded || simplificationLevel === 0) && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="prose prose-emerald max-w-none">
            <p className="text-gray-700">{alert.description}</p>

            {simplificationLevel < 2 && alert.affected_areas.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">
                  Affected Areas:
                </h4>
                <div className="flex flex-wrap gap-2">
                  {alert.affected_areas.map(area => (
                    <span
                      key={area}
                      className="bg-white border border-gray-300 px-3 py-1 rounded-full text-sm"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {simplificationLevel < 3 && alert.actions && (
              <div className="mt-4 bg-white p-4 rounded-lg border border-gray-200">
                <h4 className="font-bold text-gray-900 mb-2">
                  Recommended Actions:
                </h4>
                <ul className="list-disc pl-5 space-y-1">
                  {alert.actions.map((action, i) => (
                    <li key={i} className="text-gray-700">
                      {action}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {simplificationLevel < 1 && alert.link && (
              <div className="mt-4">
                <Button variant="outline">
                  <a
                    href={alert.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-emerald-700 border-emerald-300"
                  >
                    View Official Advisory
                  </a>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
