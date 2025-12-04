// types/alerts.ts
export type AlertType = 
  | 'weather'
  | 'security'
  | 'health'
  | 'transport'
  | 'immigration'
  | 'general';

export type AlertSeverity = 
  | 'critical'
  | 'high'
  | 'medium'
  | 'low'
  | 'info';

export interface Alert {
  id: string;
  title: string;
  description: string;
  type: AlertType;
  severity: AlertSeverity;
  source: string;
  issued_at: string;
  updated_at?: string;
  affected_areas: string[];
  actions?: string[];
  link?: string;
  unread: boolean;
}