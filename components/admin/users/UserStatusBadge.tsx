// components/admin/users/UserStatusBadge.tsx
import { cn } from '@/lib/utils/cn';

interface UserStatusBadgeProps {
  status: string;
}

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  suspended: 'bg-red-100 text-red-800',
  pending: 'bg-yellow-100 text-yellow-800',
};

const statusLabels = {
  active: 'Active',
  inactive: 'Inactive',
  suspended: 'Suspended',
  pending: 'Pending',
};

export default function UserStatusBadge({ status }: UserStatusBadgeProps) {
  const normalizedStatus = status.toLowerCase() as keyof typeof statusColors;

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
        statusColors[normalizedStatus] || statusColors.inactive
      )}
    >
      <span
        className={cn(
          'w-2 h-2 rounded-full mr-2',
          normalizedStatus === 'active' ? 'bg-green-500' : '',
          normalizedStatus === 'inactive' ? 'bg-gray-500' : '',
          normalizedStatus === 'suspended' ? 'bg-red-500' : '',
          normalizedStatus === 'pending' ? 'bg-yellow-500' : ''
        )}
      ></span>
      {statusLabels[normalizedStatus] || 'Inactive'}
    </span>
  );
}
