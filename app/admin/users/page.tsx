// app/admin/users/page.tsx
// 'use server';

import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Metadata } from 'next';
import { getAdminSession } from '@/lib/auth/admin-session';
import UsersTable from '@/components/admin/users/UsersTable';
import UserSearchBar from '@/components/admin/users/UserSearchBar';
import UserFilters from '@/components/admin/users/UserFilters';
import UsersPagination from '@/components/admin/users/UsersPagination';
import { fetchUsers } from '@/services/admin/userService';
import { UserWithRole } from '@/types/user';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusIcon } from 'lucide-react';
import { Suspense } from 'react';
import UsersTableSkeleton from '@/components/admin/users/skeletons/UsersTableSkeleton';

export const metadata: Metadata = {
  title: 'User Management | HolidayGo2 Admin',
  description: 'Manage platform users and permissions',
};

interface UsersPageProps {
  searchParams?: {
    q?: string;
    role?: string;
    status?: string;
    page?: string;
    per_page?: string;
    sort?: string;
    order?: 'asc' | 'desc';
  };
}

export default async function AdminUsersPage({ searchParams }: UsersPageProps) {
  const session = await getAdminSession();
  if (!session) redirect('/login');

  // Parse query parameters
  const query = searchParams?.q || '';
  const role = searchParams?.role || 'all';
  const status = searchParams?.status || 'all';
  const page = parseInt(searchParams?.page || '1', 10);
  const perPage = parseInt(searchParams?.per_page || '25', 10);
  const sort = searchParams?.sort || 'created_at';
  const order = (searchParams?.order as 'asc' | 'desc' | undefined) || 'desc';

  // Fetch users
  const { users, totalCount, error } = await fetchUsers({
    query,
    role,
    status,
    page,
    perPage,
    sort,
    order,
  });

  if (error) {
    console.error('Error fetching users:', error);
    return (
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">User Management</h1>
        </div>
        <div
          className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative"
          role="alert"
        >
          <strong>Error loading users:</strong>{' '}
          {error.message || 'Unknown error'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">User Management</h1>
        <Link href="/admin/users/create">
          <Button>
            <PlusIcon className="h-4 w-4 mr-2" />
            New User
          </Button>
        </Link>
      </div>

      <div className="mb-6">
        <UserSearchBar initialQuery={query} />
      </div>

      <UserFilters currentRole={role} currentStatus={status} />

      <div className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white shadow">
        <Suspense fallback={<UsersTableSkeleton />}>
          <UsersTable users={users} sortColumn={sort} sortOrder={order} />
        </Suspense>
      </div>

      <UsersPagination
        currentPage={page}
        totalPages={Math.ceil(totalCount / perPage)}
        totalItems={totalCount}
        perPage={perPage}
      />
    </div>
  );
}
