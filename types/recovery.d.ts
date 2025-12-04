// types/recovery.d.ts
//
// Account / session recovery domain types.
//
// Pure declarations used by:
// - password reset flows
// - magic link login
// - journey/session recovery

import type { UserIdentity } from './context';

export type RecoveryChannel =
  | 'email'
  | 'sms'
  | 'whatsapp';

export type RecoveryTokenType =
  | 'password_reset'
  | 'magic_login'
  | 'email_verification';

export type RecoveryStatus =
  | 'pending'
  | 'used'
  | 'expired'
  | 'revoked';

/**
 * Token record used by the auth/recovery layer.
 */
export interface RecoveryToken {
  id: string;
  userId: string;
  type: RecoveryTokenType;
  channel: RecoveryChannel;
  /**
   * Hashed token value stored server-side.
   */
  tokenHash: string;
  createdAt: string; // ISO
  expiresAt: string; // ISO
  usedAt?: string;   // ISO
  status: RecoveryStatus;
  /**
   * Metadata for auditing and fraud checks.
   */
  ipHash?: string | null;
  userAgent?: string | null;
}

/**
 * Public-facing recovery request used by forms and actions.
 */
export interface RecoveryRequest {
  type: RecoveryTokenType;
  channel: RecoveryChannel;
  /**
   * For email-based flows, this will be the email address.
   */
  identifier: string;
}

/**
 * Snapshot used by UI to display the state of a recovery flow.
 */
export interface RecoveryState {
  user?: UserIdentity | null;
  /**
   * Whether we have sent an email/SMS to the user.
   */
  linkSent: boolean;
  /**
   * Optional message to display (human readable).
   */
  message?: string;
  /**
   * Whether a given token has been validated.
   */
  tokenValid?: boolean;
  /**
   * Whether the password has been successfully reset.
   */
  passwordResetComplete?: boolean;
}

/**
 * Error structure used by the recovery layer.
 */
export interface RecoveryError {
  code:
    | 'invalid_token'
    | 'expired_token'
    | 'too_many_requests'
    | 'user_not_found'
    | 'channel_unavailable'
    | 'unknown';
  message: string;
}

/**
 * Timeline event for internal auditing of recovery flows.
 */
export interface RecoveryTimelineEvent {
  id: string;
  userId?: string;
  tokenId?: string;
  type:
    | 'request_created'
    | 'link_sent'
    | 'token_validated'
    | 'token_expired'
    | 'password_reset'
    | 'revoked';
  createdAt: string; // ISO
  ipHash?: string | null;
  meta?: Record<string, unknown>;
}
