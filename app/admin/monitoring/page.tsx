// app/admin/monitoring/page.tsx
// "use server"; // removed – page is already a server component

import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth/admin-session';
import SystemHealthDashboard from '@/components/admin/monitoring/SystemHealthDashboard';
import { fetchSystemMetrics } from '@/services/admin/monitoringService';
import { Suspense } from 'react';
import DashboardSkeleton from '@/components/admin/monitoring/skeletons/DashboardSkeleton';
import { fetchAgentStatus } from '@/services/agents/statusService';
import { fetchRecentErrors } from '@/services/admin/errorService';

export const metadata: Metadata = {
  title: 'System Monitoring | HolidayGo2 Admin',
  description: 'Real-time monitoring of platform health and performance',
};

export default async function AdminMonitoringPage() {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  // Fetch data in parallel
  const [systemMetrics, agentStatus, recentErrors] = await Promise.all([
    fetchSystemMetrics(),
    fetchAgentStatus(),
    fetchRecentErrors({ limit: 5 }),
  ]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">System Monitoring Dashboard</h1>

      <Suspense fallback={<DashboardSkeleton />}>
        <SystemHealthDashboard
          systemMetrics={systemMetrics}
          agentStatus={agentStatus}
          recentErrors={recentErrors}
        />
      </Suspense>
    </div>
  );
}
