// types/admin.ts
export interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  networkTraffic: number; // in MB/s
  database: {
    status: 'online' | 'offline' | 'degraded';
    latency: number; // in ms
    connections: number;
  };
  activeSessions: Session[];
  errorRates: ErrorRatePoint[];
  latency: LatencyPoint[];
}

export interface Session {
  id: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  ip: string;
  location: {
    city: string;
    country: string;
  };
  agent: string;
  duration: string;
  lastActive: string;
}

export interface ErrorRatePoint {
  timestamp: string;
  errors: number;
  warnings: number;
}

export interface LatencyPoint {
  timestamp: string;
  api: number; // in ms
  database: number; // in ms
  network: number; // in ms
}

export type AgentStatus = {
  name: string;
  status: 'online' | 'offline' | 'degraded' | 'maintenance';
  uptime: string;
  lastPing?: string;
};