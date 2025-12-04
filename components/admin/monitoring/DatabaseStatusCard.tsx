// components/admin/monitoring/DatabaseStatusCard.tsx

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Gauge from '@/components/ui/gauge';
import { Skeleton } from '@/components/ui/skeleton';

// Local cn helper (UI utils does NOT export cn)
function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

interface DatabaseStatusCardProps {
  status: 'online' | 'offline' | 'degraded';
  latency: number;
}

export default function DatabaseStatusCard({
  status,
  latency,
}: DatabaseStatusCardProps) {
  const latencyStatus =
    latency < 100 ? 'good' : latency < 300 ? 'warning' : 'critical';

  return (
    <Card>
      <CardHeader>
        <CardTitle>Database Status</CardTitle>
      </CardHeader>

      <CardContent className="flex flex-col items-center">
        {!status ? (
          <Skeleton className="h-32 w-full rounded-lg" />
        ) : (
          <>
            <Gauge
              value={latency}
              label="Latency"
              unit="ms"
              ranges={[
                { min: 0, max: 100, color: '#10B981' },
                { min: 100, max: 300, color: '#F59E0B' },
                { min: 300, max: 1000, color: '#EF4444' },
              ]}
              size="medium"
            />

            <div className="mt-4 text-center">
              <div className="flex items-center justify-center">
                <span
                  className={cn(
                    'w-3 h-3 rounded-full mr-2',
                    status === 'online'
                      ? 'bg-green-500'
                      : status === 'degraded'
                      ? 'bg-yellow-500'
                      : 'bg-red-500'
                  )}
                />
                <span className="font-medium">
                  {status === 'online'
                    ? 'Operational'
                    : status === 'degraded'
                    ? 'Degraded'
                    : 'Offline'}
                </span>
              </div>

              <p className="text-sm text-gray-500 mt-1">
                {latency.toFixed(1)}ms average latency
              </p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
