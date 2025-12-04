// components/admin/users/UsersTable.tsx
import Link from 'next/link';
import { UserWithRole } from '@/types/user';
import UserStatusBadge from './UserStatusBadge';
import UserRoleBadge from './UserRoleBadge';
import { formatDate } from '@/utils/date';
import { Button } from '@/components/ui/button';
import SortableHeader from '@/components/ui/SortableHeader';
import { Badge } from '@/components/ui/badge';

interface UsersTableProps {
  users: UserWithRole[];
  sortColumn?: string;
  sortOrder?: 'asc' | 'desc';
}

export default function UsersTable({ users, sortColumn, sortOrder }: UsersTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <SortableHeader
              column="email"
              currentSort={sortColumn}
              sortOrder={sortOrder}
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              User
            </SortableHeader>

            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Role
            </th>

            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>

            <SortableHeader
              column="created_at"
              currentSort={sortColumn}
              sortOrder={sortOrder}
              className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
            >
              Joined
            </SortableHeader>

            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Last Active
            </th>

            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>

        <tbody className="bg-white divide-y divide-gray-200">
          {users.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                No users found matching your criteria
              </td>
            </tr>
          ) : (
            users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10">
                      {user.avatar_url ? (
                        <img
                          className="h-10 w-10 rounded-full"
                          src={user.avatar_url}
                          alt={user.full_name ?? 'User avatar'}
                        />
                      ) : (
                        <div className="bg-gray-200 border-2 border-dashed rounded-xl w-10 h-10" />
                      )}
                    </div>

                    <div className="ml-4">
                      <div className="font-medium text-gray-900">
                        {user.full_name || 'Unnamed User'}
                      </div>
                      <div className="text-sm text-gray-500">{user.email}</div>

                      {user.is_admin && (
                        <Badge variant="admin" className="mt-1">
                          Admin
                        </Badge>
                      )}
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <UserRoleBadge role={user.role} />
                </td>

                <td className="px-6 py-4 whitespace-nowrap">
                  <UserStatusBadge status={user.status} />
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {formatDate(user.created_at)}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.last_sign_in_at ? formatDate(user.last_sign_in_at) : 'Never'}
                </td>

                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <Button variant="outline" size="sm">
                    <Link href={`/admin/users/${user.id}`}>Manage</Link>
                  </Button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
