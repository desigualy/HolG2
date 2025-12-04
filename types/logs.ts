// types/logs.ts
export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'critical';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  message: string;
  path?: string;
  user_id?: string;
  metadata?: Record<string, any>;
}