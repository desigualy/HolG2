// components/admin/monitoring/SystemAlerts.tsx
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { SystemMetrics } from '@/types/admin';
import { TriangleAlert, CheckCircle } from 'lucide-react';

interface SystemAlertsProps {
  metrics: SystemMetrics;
}

export default function SystemAlerts({ metrics }: SystemAlertsProps) {
  const alerts = [];
  
  // CPU alert
  if (metrics.cpuUsage > 85) {
    alerts.push({
      id: 'cpu',
      title: 'High CPU Usage',
      description: `CPU usage is at ${metrics.cpuUsage.toFixed(1)}% which may impact performance`,
      severity: 'critical'
    });
  } else if (metrics.cpuUsage > 70) {
    alerts.push({
      id: 'cpu',
      title: 'Elevated CPU Usage',
      description: `CPU usage is at ${metrics.cpuUsage.toFixed(1)}% - monitor for potential issues`,
      severity: 'warning'
    });
  }
  
  // Memory alert
  if (metrics.memoryUsage > 90) {
    alerts.push({
      id: 'memory',
      title: 'High Memory Usage',
      description: `Memory usage is at ${metrics.memoryUsage.toFixed(1)}% - consider scaling`,
      severity: 'critical'
    });
  } else if (metrics.memoryUsage > 80) {
    alerts.push({
      id: 'memory',
      title: 'Elevated Memory Usage',
      description: `Memory usage is at ${metrics.memoryUsage.toFixed(1)}% - monitor closely`,
      severity: 'warning'
    });
  }
  
  // Database latency alert
  if (metrics.database.latency > 300) {
    alerts.push({
      id: 'db-latency',
      title: 'Database Latency High',
      description: `Database queries averaging ${metrics.database.latency.toFixed(1)}ms response time`,
      severity: 'critical'
    });
  }
  
  // Error rate alert
  if (metrics.errorRates.some(rate => rate.errors > 20)) {
    const peak = Math.max(...metrics.errorRates.map(r => r.errors));
    alerts.push({
      id: 'error-rate',
      title: 'Elevated Error Rate',
      description: `Peak error rate reached ${peak} errors per hour`,
      severity: 'warning'
    });
  }
  
  // No alerts state
  if (alerts.length === 0) {
    return (
      <Alert variant="success">
        <CheckCircle className="h-4 w-4" />
        <AlertTitle>All systems operational</AlertTitle>
        <AlertDescription>
          No critical issues detected. System performance is within normal parameters.
        </AlertDescription>
      </Alert>
    );
  }
  
  // Sort critical alerts first
  const sortedAlerts = [...alerts].sort((a, b) => 
    a.severity === 'critical' ? -1 : b.severity === 'critical' ? 1 : 0
  );

  return (
    <div className="space-y-3">
      {sortedAlerts.map(alert => (
        <Alert 
          key={alert.id} 
          variant={alert.severity === 'critical' ? 'destructive' : 'warning'}
        >
          <TriangleAlert className="h-4 w-4" />
          <AlertTitle>{alert.title}</AlertTitle>
          <AlertDescription>
            {alert.description}
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
}