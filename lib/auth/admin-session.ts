// lib/auth/admin-session.ts
import { createClient } from '@/lib/supabase/server';

export type AdminSession = {
  userId: string;
  email?: string | null;
  role?: string | null;
} | null;

export async function getAdminSession(): Promise<AdminSession> {
  const supabase = createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const role =
    (user.app_metadata?.role as string | undefined) ??
    (user.user_metadata?.role as string | undefined) ??
    null;

  // Only allow admin-level roles through
  if (!role || !['admin', 'superadmin'].includes(role)) {
    return null;
  }

  return {
    userId: user.id,
    email: user.email,
    role,
  };
}
