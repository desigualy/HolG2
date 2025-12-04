// services/auditService.ts
//
// Security audit / event logging service.
//
// Used by:
// - app/Profile/security/actions.ts  (logSecurityEvent)
//
// Behaviour:
// - Writes audit events to the `security_events` table in Supabase.
// - Never throws to the caller; failures are logged to console.
// - Minimal schema so you can extend the table without touching
//   this module.

import { createClient } from '@/lib/supabase/server';

const TABLE_NAME = 'security_events';

export interface SecurityEvent {
  id?: string;
  user_id: string;
  event_type: string;
  created_at?: string;
  ip_address?: string | null;
  user_agent?: string | null;
  metadata?: Record<string, unknown> | null;
}

/**
 * Log a security-relevant event for a user, such as:
 * - password_change
 * - 2fa_enabled / 2fa_disabled
 * - login_success / login_failure
 * - session_revoked
 *
 * This function is intentionally fire-and-forget: callers should
 * not depend on it for control flow.
 */
export async function logSecurityEvent(
  userId: string,
  eventType: string,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  const supabase = createClient();

  const event: SecurityEvent = {
    user_id: userId,
    event_type: eventType,
    metadata: Object.keys(metadata).length ? metadata : null,
  };

  try {
    const { error } = await supabase.from(TABLE_NAME).insert(event);

    if (error) {
      console.error(
        '[auditService] Failed to log security event:',
        { userId, eventType },
        error,
      );
    }
  } catch (err) {
    console.error(
      '[auditService] Unexpected error while logging security event:',
      { userId, eventType },
      err,
    );
  }
}

export default {
  logSecurityEvent,
};
