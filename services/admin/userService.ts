// services/admin/userService.ts
import { createClient } from '@/lib/supabase/server';
import { UserWithRole } from '@/types/user';

interface FetchUsersOptions {
  query?: string;
  role?: string;
  status?: string;
  page?: number;
  perPage?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export async function fetchUsers({
  query = '',
  role = 'all',
  status = 'all',
  page = 1,
  perPage = 25,
  sort = 'created_at',
  order = 'desc'
}: FetchUsersOptions) {
  const supabase = createClient();
  
  try {
    // Calculate pagination
    const from = (page - 1) * perPage;
    const to = from + perPage - 1;

    let queryBuilder = supabase
      .from('users_with_roles')
      .select('*', { count: 'exact' })
      .range(from, to);

    // Apply search query
    if (query) {
      queryBuilder = queryBuilder.or(
        `email.ilike.%${query}%,full_name.ilike.%${query}%,id.eq.${query}`
      );
    }

    // Apply role filter
    if (role && role !== 'all') {
      queryBuilder = queryBuilder.eq('role', role);
    }

    // Apply status filter
    if (status && status !== 'all') {
      queryBuilder = queryBuilder.eq('status', status);
    }

    // Apply sorting
    if (sort) {
      queryBuilder = queryBuilder.order(sort, { ascending: order === 'asc' });
    } else {
      queryBuilder = queryBuilder.order('created_at', { ascending: false });
    }

    const { data, error, count } = await queryBuilder;

    if (error) throw error;

    return {
      users: data as UserWithRole[],
      totalCount: count || 0,
      error: null
    };
  } catch (error: any) {
    console.error('Error fetching users:', error);
    return {
      users: [],
      totalCount: 0,
      error: {
        message: error.message || 'Failed to fetch users',
        code: error.code || 'UNKNOWN'
      }
    };
  }
}