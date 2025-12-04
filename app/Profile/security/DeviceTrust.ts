// app/Profile/security/DeviceTrust.ts

/**
 * Device trust scoring and labels.
 *
 * This module is deliberately UI-agnostic – it provides a small,
 * well-defined scoring model that other components can consume to
 * display security posture and suspicious-device warnings.
 */

export type DeviceRiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface DeviceTrustSignals {
  /**
   * Whether this device is explicitly marked as trusted by the user.
   */
  isTrustedDevice?: boolean;

  /**
   * Number of days since the device was last seen.
   */
  daysSinceLastSeen?: number;

  /**
   * Whether two-factor authentication is enabled for the account.
   */
  hasTwoFactorEnabled?: boolean;

  /**
   * Whether the current IP / geo is considered unusual for this user.
   */
  unusualLocation?: boolean;

  /**
   * Count of recent failed login attempts from this device.
   */
  recentFailedAttempts?: number;

  /**
   * Whether this device has been involved in a previous security incident.
   */
  flaggedBySecuritySystem?: boolean;

  /**
   * Optional human-readable device name, for display in UIs.
   */
  deviceLabel?: string;
}

export interface DeviceTrustAssessment {
  /**
   * Normalised trust score from 0 (no trust) to 100 (high trust).
   */
  score: number;

  /**
   * High-level risk label suitable for colour coding.
   */
  level: DeviceRiskLevel;

  /**
   * Human-readable explanation string.
   */
  summary: string;

  /**
   * Optional hints for UI (badges, emojis, etc.).
   */
  indicators: string[];
}

function clamp(value: number, min = 0, max = 100): number {
  if (!Number.isFinite(value)) return min;
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

/**
 * Computes a device trust score from the supplied signals.
 *
 * The scoring model intentionally errs on the side of caution:
 *  - Unusual location and previous incidents are heavily weighted.
 *  - Failed attempts degrade trust quickly.
 *  - Trusted devices and 2FA increase trust, but never to 100.
 */
export function calculateDeviceTrust(
  signals: DeviceTrustSignals,
): DeviceTrustAssessment {
  let score = 50;

  if (signals.isTrustedDevice) score += 20;
  if (signals.hasTwoFactorEnabled) score += 15;

  if (typeof signals.daysSinceLastSeen === 'number') {
    if (signals.daysSinceLastSeen > 60) {
      score -= 15;
    } else if (signals.daysSinceLastSeen > 30) {
      score -= 10;
    }
  }

  if (signals.unusualLocation) score -= 25;

  if (typeof signals.recentFailedAttempts === 'number') {
    if (signals.recentFailedAttempts >= 5) {
      score -= 25;
    } else if (signals.recentFailedAttempts >= 3) {
      score -= 15;
    } else if (signals.recentFailedAttempts > 0) {
      score -= 5;
    }
  }

  if (signals.flaggedBySecuritySystem) {
    score -= 40;
  }

  score = clamp(score, 0, 100);

  let level: DeviceRiskLevel = 'low';
  if (score < 25) level = 'critical';
  else if (score < 50) level = 'high';
  else if (score < 75) level = 'medium';
  else level = 'low';

  const indicators: string[] = [];

  if (signals.unusualLocation) indicators.push('unusual-location');
  if (signals.flaggedBySecuritySystem) indicators.push('previous-incident');
  if (signals.recentFailedAttempts && signals.recentFailedAttempts > 0) {
    indicators.push('recent-failures');
  }
  if (signals.hasTwoFactorEnabled) indicators.push('two-factor');
  if (signals.isTrustedDevice) indicators.push('trusted-device');

  const labelDevice =
    signals.deviceLabel && signals.deviceLabel.trim().length > 0
      ? signals.deviceLabel.trim()
      : 'this device';

  let summary: string;

  switch (level) {
    case 'critical':
      summary = `High-risk activity detected on ${labelDevice}. Review immediately.`;
      break;
    case 'high':
      summary = `Suspicious signals detected on ${labelDevice}. Please verify.`;
      break;
    case 'medium':
      summary = `Some caution advised for ${labelDevice}. Keep an eye on activity.`;
      break;
    default:
      summary = `${labelDevice} looks safe based on recent activity.`;
      break;
  }

  return {
    score,
    level,
    summary,
    indicators,
  };
}

/**
 * Convenience alias for legacy stubs expecting a default export.
 */
export const DeviceTrust = {
  calculate: calculateDeviceTrust,
};

export default DeviceTrust;
