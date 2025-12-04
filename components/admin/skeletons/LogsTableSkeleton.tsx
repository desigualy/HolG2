// components/admin/skeletons/LogsTableSkeleton.tsx

import MonitoringLogsTableSkeleton from '@/components/admin/monitoring/skeletons/LogsTableSkeleton';

/**
 * Canonical LogsTableSkeleton used by the admin logs page.
 *
 * We delegate to the monitoring skeleton implementation to avoid
 * duplication and keep the visual behaviour consistent.
 */
export const LogsTableSkeleton = MonitoringLogsTableSkeleton;

export default MonitoringLogsTableSkeleton;
