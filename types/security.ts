// types/security.ts
//
// Security domain types for HolidayGo2.com.
//
// These types are used by:
// - Profile > Security dashboard
// - services/securityService.ts
// - Future auth/session monitoring views
//
// They are deliberately structural and production-safe:
// - No `any`
// - All numeric fields are clearly bounded or documented
// - All time fields are ISO-8601 strings

/**
 * Overall security snapshot for a user account,
 * as shown on the Profile > Security dashboard.
 */
export interface SecurityData {
  /**
   * Aggregate security score (0–100).
   * 0  = extremely weak / compromised
   * 100 = hardened, all safeguards enabled
   */
  securityScore: number;

  /**
   * High-level password strength label.
   * The union covers UI strings; additional custom labels are allowed.
   */
  passwordStrength: 'Weak' | 'Medium' | 'Strong' | 'Excellent' | (string & {});

  /**
   * Number of active security alerts currently affecting the account.
   * Example: unusual sign-in, device not recognised, 2FA disabled, etc.
   */
  activeAlerts: number;

  /**
   * Count of devices marked as trusted by the user.
   */
  trustedDevices: number;

  /**
   * Whether any form of two-factor authentication is enabled.
   */
  twoFactorEnabled: boolean;

  /**
   * ISO-8601 timestamp of the last completed security checkup.
   * Example: "2025-11-30T21:15:00.000Z"
   */
  lastSecurityCheck: string;
}

/**
 * A single active authentication session.
 *
 * Used for:
 * - Listing current logins
 * - Allowing the user to revoke old sessions
 */
export interface Session {
  /** Unique identifier for this session (server-side token or DB ID). */
  id: string;

  /** Human-readable device name, e.g. "MacBook Pro", "Pixel 9". */
  device: string;

  /**
   * Device class for iconography and filtering.
   */
  deviceType: 'desktop' | 'mobile' | 'tablet' | (string & {});

  /** Rough location label, e.g. "London, UK". */
  location: string;

  /** IP address used by this session. */
  ipAddress: string;

  /**
   * ISO-8601 timestamp of the last activity seen on this session.
   */
  lastActive: string;

  /**
   * True if this row represents the *current* browser / device
   * for the logged-in user.
   */
  isCurrent: boolean;
}

/**
 * A registered device for the account – this may be broader than
 * the current session list (e.g. trusted phone that is not active).
 */
export interface Device {
  /** Stable identifier for this device in our system. */
  id: string;

  /** Human-readable label, e.g. "iPhone 14", "Work Laptop". */
  name: string;

  /**
   * Device category. UI code typically uses this for icons.
   */
  type: 'desktop' | 'mobile' | 'tablet' | (string & {});

  /**
   * ISO-8601 timestamp when this device was last seen by the system.
   */
  lastSeen: string;

  /**
   * Rough geolocation or region text for UX display.
   */
  location: string;

  /**
   * Whether the user has explicitly marked this device as trusted.
   */
  trusted: boolean;
}
