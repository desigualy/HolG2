// components/admin/monitoring/SystemHealthDashboard.tsx
import React from 'react';
import SystemMetricsPanel from './SystemMetricsPanel';
import AgentStatusGrid from './AgentStatusGrid';
import ErrorRateChart from './charts/ErrorRateChart';
import LatencyChart from './charts/LatencyChart';
import ActiveSessionsPanel from './ActiveSessionsPanel';
import DatabaseStatusCard from './DatabaseStatusCard';
import RecentErrorsTable from './RecentErrorsTable';
import SystemAlerts from './SystemAlerts';
import { AgentStatus, SystemMetrics } from '@/types/admin';
import { LogEntry } from '@/types/logs';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

interface SystemHealthDashboardProps {
  systemMetrics: SystemMetrics;
  agentStatus: AgentStatus[];
  recentErrors: LogEntry[];
}

export default function SystemHealthDashboard({
  systemMetrics,
  agentStatus,
  recentErrors,
}: SystemHealthDashboardProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold">Real-time System Status</h2>
        <Button variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh Data
        </Button>
      </div>

      <SystemAlerts metrics={systemMetrics} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SystemMetricsPanel metrics={systemMetrics} />
        </div>
        <div>
          <DatabaseStatusCard
            status={systemMetrics.database.status}
            latency={systemMetrics.database.latency}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ErrorRateChart data={systemMetrics.errorRates} />
        <LatencyChart data={systemMetrics.latency} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-4">Agent Status</h3>
          <AgentStatusGrid agents={agentStatus} />
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-4">Active Sessions</h3>
          <ActiveSessionsPanel sessions={systemMetrics.activeSessions} />
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold mb-4">Recent Critical Errors</h3>
        <RecentErrorsTable errors={recentErrors} />
      </div>
    </div>
  );
}
