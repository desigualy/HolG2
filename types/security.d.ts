// types/security.d.ts
export interface SecurityData {
  securityScore: number;
  passwordStrength: 'Weak' | 'Medium' | 'Strong' | 'Excellent';
  activeAlerts: number;
  trustedDevices: number;
  twoFactorEnabled: boolean;
  lastSecurityCheck: string;
}

export interface Session {
  id: string;
  device: string;
  deviceType: 'desktop' | 'mobile' | 'tablet';
  location: string;
  ipAddress: string;
  lastActive: string;
  isCurrent: boolean;
}

export interface Device {
  id: string;
  name: string;
  type: string;
  lastUsed: string;
  location: string;
  trusted: boolean;
}