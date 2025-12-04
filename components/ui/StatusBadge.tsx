// components/ui/StatusBadge.tsx

// Local cn utility (since @/lib/utils does NOT export cn under CUT-001)
function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

interface StatusBadgeProps {
  status: 'online' | 'offline' | 'degraded' | 'maintenance';
}

const statusColors = {
  online: 'bg-green-100 text-green-800',
  offline: 'bg-red-100 text-red-800',
  degraded: 'bg-yellow-100 text-yellow-800',
  maintenance: 'bg-blue-100 text-blue-800',
};

const statusLabels = {
  online: 'Online',
  offline: 'Offline',
  degraded: 'Degraded',
  maintenance: 'Maintenance',
};

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
        statusColors[status]
      )}
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full mr-2',
          status === 'online' && 'bg-green-500',
          status === 'offline' && 'bg-red-500',
          status === 'degraded' && 'bg-yellow-500',
          status === 'maintenance' && 'bg-blue-500'
        )}
      ></span>
      {statusLabels[status]}
    </span>
  );
}
