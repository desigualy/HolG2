// types/security.ts

// Overall security snapshot for a user
export interface SecurityData {
  securityScore: number;        // 0–100
  passwordStrength: 'Weak' | 'Medium' | 'Strong' | string;
  activeAlerts: number;
  trustedDevices: number;
  twoFactorEnabled: boolean;
  lastSecurityCheck: string;    // ISO datetime string
}

// An active auth session
export interface Session {
  id: string;
  device: string;               // e.g. "MacBook Pro"
  deviceType: 'desktop' | 'mobile' | 'tablet' | string;
  location: string;             // human-readable location
  ipAddress: string;
  lastActive: string;           // ISO datetime string
  isCurrent: boolean;
}

// A registered device in the account (for other screens / future use)
export interface Device {
  id: string;
  name: string;                 // e.g. "iPhone 14"
  type: 'desktop' | 'mobile' | 'tablet' | string;
  lastSeen: string;             // ISO datetime string
  trusted: boolean;
  location?: string;
}
