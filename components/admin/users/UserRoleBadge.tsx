// components/admin/users/UserRoleBadge.tsx
import { cn } from '@/lib/utils/cn';

interface UserRoleBadgeProps {
  role: string;
}

const roleColors = {
  admin: 'bg-purple-100 text-purple-800',
  moderator: 'bg-blue-100 text-blue-800',
  agent: 'bg-indigo-100 text-indigo-800',
  user: 'bg-gray-100 text-gray-800',
};

const roleLabels = {
  admin: 'Admin',
  moderator: 'Moderator',
  agent: 'Agent',
  user: 'User',
};

export default function UserRoleBadge({ role }: UserRoleBadgeProps) {
  const normalizedRole = role.toLowerCase() as keyof typeof roleColors;

  return (
    <span
      className={cn(
        'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium',
        roleColors[normalizedRole] || roleColors.user
      )}
    >
      {roleLabels[normalizedRole] || 'User'}
    </span>
  );
}
