// components/admin/monitoring/SystemMetricsPanel.tsx
'use client';

import Gauge from '@/components/ui/gauge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useMemo } from 'react';
import { SystemMetrics } from '@/types/admin';

interface SystemMetricsPanelProps {
  metrics: SystemMetrics;
}

type MetricKey = 'cpu' | 'memory' | 'network';

interface GaugeRange {
  min: number;
  max: number;
  color: string;
}

interface GaugeConfig {
  label: string;
  unit: string;
  ranges: GaugeRange[];
}

const gaugeConfig: Record<MetricKey, GaugeConfig> = {
  cpu: {
    label: 'CPU Usage',
    unit: '%',
    ranges: [
      { min: 0, max: 60, color: '#10B981' }, // green
      { min: 60, max: 85, color: '#F59E0B' }, // yellow
      { min: 85, max: 100, color: '#EF4444' }, // red
    ],
  },
  memory: {
    label: 'Memory Usage',
    unit: '%',
    ranges: [
      { min: 0, max: 70, color: '#10B981' },
      { min: 70, max: 90, color: '#F59E0B' },
      { min: 90, max: 100, color: '#EF4444' },
    ],
  },
  network: {
    label: 'Network I/O',
    unit: 'MB/s',
    ranges: [
      { min: 0, max: 100, color: '#10B981' },
      { min: 100, max: 500, color: '#F59E0B' },
      { min: 500, max: 1000, color: '#EF4444' },
    ],
  },
};

export default function SystemMetricsPanel({ metrics }: SystemMetricsPanelProps) {
  const values = useMemo(
    () => ({
      cpu: metrics.cpuUsage,
      memory: metrics.memoryUsage,
      network: metrics.networkTraffic,
    }),
    [metrics]
  );

  if (!metrics) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>System Metrics</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex flex-col items-center">
              <Skeleton className="h-32 w-32 rounded-full" />
              <Skeleton className="h-4 w-24 mt-2" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>System Metrics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(Object.entries(values) as [MetricKey, number][]).map(
            ([key, value]) => (
              <div key={key} className="flex flex-col items-center">
                <Gauge
                  value={value}
                  label={gaugeConfig[key].label}
                  unit={gaugeConfig[key].unit}
                  ranges={gaugeConfig[key].ranges}
                  size="large"
                />
                <div className="mt-2 text-center">
                  <p className="text-sm text-gray-500">
                    {gaugeConfig[key].label}
                  </p>
                  <p className="text-lg font-semibold">
                    {value.toFixed(1)}
                    {gaugeConfig[key].unit}
                  </p>
                </div>
              </div>
            )
          )}
        </div>
      </CardContent>
    </Card>
  );
}
