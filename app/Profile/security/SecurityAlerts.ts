// app/Profile/security/SecurityAlerts.ts
'use client';

import * as React from 'react';
import EmotionalCard from '@/components/ui/EmotionalCard';
import { useDyslexiaFont } from '@/hooks/accessibility/useDyslexiaFont';
import { useCognitiveLoad } from '@/hooks/cognitive/useCognitiveLoad';
import { applyToneSofteners } from '@/lib/emotional/tone';
import * as securityService from '@/services/securityService';
import { Bell, AlertTriangle, ShieldCheck } from 'lucide-react';

interface SecurityAlertsProps {
  userId: string;
  cognitiveLoad: number;
}

type SecurityAlertSeverity = 'info' | 'warning' | 'critical';

interface SecurityAlert {
  id: string;
  severity: SecurityAlertSeverity;
  title: string;
  description: string;
  createdAt: string;
  acknowledged?: boolean;
}

function normaliseSeverity(input: any): SecurityAlertSeverity {
  const value =
    typeof input === 'string' ? input.toLowerCase().trim() : '';

  if (value === 'warning') return 'warning';
  if (value === 'critical' || value === 'high') return 'critical';
  return 'info';
}

function normaliseAlert(raw: any, index: number): SecurityAlert {
  const severity = normaliseSeverity(raw?.severity);
  const id =
    typeof raw?.id === 'string' && raw.id.length > 0
      ? raw.id
      : `alert_${index}`;

  const title =
    typeof raw?.title === 'string' && raw.title.trim().length > 0
      ? raw.title.trim()
      : severity === 'critical'
      ? 'Important security warning'
      : severity === 'warning'
      ? 'Please review your security settings'
      : 'Security notice';

  const description =
    typeof raw?.description === 'string' && raw.description.trim().length > 0
      ? raw.description.trim()
      : 'We detected a change in your account activity. Review your security dashboard to confirm everything looks right.';

  const createdAt =
    typeof raw?.createdAt === 'string' && raw.createdAt.length > 0
      ? raw.createdAt
      : new Date().toISOString();

  const acknowledged =
    typeof raw?.acknowledged === 'boolean' ? raw.acknowledged : false;

  return {
    id,
    severity,
    title,
    description,
    createdAt,
    acknowledged,
  };
}

const SecurityAlerts = ({
  userId,
  cognitiveLoad,
}: SecurityAlertsProps): React.ReactElement => {
  const { isDyslexic } = useDyslexiaFont();
  const { currentLoad } = useCognitiveLoad();

  const [alerts, setAlerts] = React.useState<SecurityAlert[]>([]);
  const [loading, setLoading] = React.useState<boolean>(true);
  const [error, setError] = React.useState<string | null>(null);

  const totalLoad = currentLoad + cognitiveLoad;
  const softened = (text: string) => applyToneSofteners(text, totalLoad);

  React.useEffect(() => {
    let cancelled = false;

    async function loadAlerts(uid: string) {
      setLoading(true);
      setError(null);

      try {
        const mod = securityService as any;

        const fn =
          mod.fetchSecurityAlerts ||
          mod.getSecurityAlerts ||
          mod.listSecurityAlerts ||
          mod.loadSecurityAlerts;

        let result: any[] = [];

        if (typeof fn === 'function') {
          const maybe = await fn(uid);
          if (Array.isArray(maybe)) {
            result = maybe;
          } else if (maybe && Array.isArray(maybe.alerts)) {
            result = maybe.alerts;
          }
        }

        if (!cancelled) {
          const normalised = result.map((item, index) =>
            normaliseAlert(item, index),
          );
          setAlerts(normalised);
        }
      } catch (_err) {
        if (!cancelled) {
          setError(
            'We could not load your latest security alerts. Please try again shortly.',
          );
          setAlerts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (userId) {
      void loadAlerts(userId);
    } else {
      setLoading(false);
      setAlerts([]);
    }

    return () => {
      cancelled = true;
    };
  }, [userId]);

  const headerClass =
    'text-sm font-semibold text-soft-primary ' +
    (isDyslexic ? 'font-dyslexia' : '');
  const textClass =
    'text-xs text-soft-gray ' + (isDyslexic ? 'font-dyslexia' : '');

  const chipBase =
    'inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium';
  const chipClasses: Record<SecurityAlertSeverity, string> = {
    info: chipBase + ' bg-soft-accent-bg text-soft-accent',
    warning: chipBase + ' bg-amber-50 text-amber-700',
    critical: chipBase + ' bg-soft-error/10 text-soft-error',
  };

  const iconForSeverity = (
    severity: SecurityAlertSeverity,
  ): React.ReactElement => {
    if (severity === 'critical') {
      return React.createElement(AlertTriangle, {
        size: 18,
        className: 'text-soft-error',
      });
    }
    if (severity === 'warning') {
      return React.createElement(Bell, {
        size: 18,
        className: 'text-amber-600',
      });
    }
    return React.createElement(ShieldCheck, {
      size: 18,
      className: 'text-soft-accent',
    });
  };

  let body: React.ReactNode;

  if (loading) {
    body = React.createElement(
      'div',
      { className: 'space-y-3' },
      Array.from({ length: 3 }).map((_, index) =>
        React.createElement(
          'div',
          {
            key: index,
            className: 'flex items-center gap-3',
          },
          [
            React.createElement('div', {
              key: 'icon',
              className: 'w-8 h-8 rounded-full bg-soft-gray-100',
            }),
            React.createElement(
              'div',
              { key: 'text', className: 'flex-1 space-y-2' },
              [
                React.createElement('div', {
                  key: 'line1',
                  className: 'h-3.5 bg-soft-gray-100 rounded w-3/4',
                }),
                React.createElement('div', {
                  key: 'line2',
                  className: 'h-3 bg-soft-gray-100 rounded w-2/3',
                }),
              ],
            ),
          ],
        ),
      ),
    );
  } else if (error) {
    body = React.createElement(
      'p',
      { className: textClass },
      softened(error),
    );
  } else if (!alerts.length) {
    body = React.createElement(
      'p',
      { className: textClass },
      softened(
        'No active security alerts right now. Keep an eye on this panel for any important changes.',
      ),
    );
  } else {
    body = React.createElement(
      'div',
      { className: 'space-y-3' },
      alerts.map((alert) =>
        React.createElement(
          'div',
          {
            key: alert.id,
            className:
              'flex items-start gap-3 rounded-xl border border-soft-gray-100 bg-soft-background/60 px-3 py-2.5',
          },
          [
            React.createElement(
              'div',
              { key: 'icon', className: 'mt-0.5' },
              iconForSeverity(alert.severity),
            ),
            React.createElement(
              'div',
              { key: 'content', className: 'flex-1 space-y-1' },
              [
                React.createElement(
                  'div',
                  {
                    key: 'titleRow',
                    className: 'flex items-center gap-2 justify-between',
                  },
                  [
                    React.createElement(
                      'h3',
                      { key: 'title', className: headerClass },
                      softened(alert.title),
                    ),
                    React.createElement(
                      'span',
                      {
                        key: 'chip',
                        className: chipClasses[alert.severity],
                      },
                      alert.severity === 'critical'
                        ? 'Critical'
                        : alert.severity === 'warning'
                        ? 'Warning'
                        : 'Info',
                    ),
                  ],
                ),
                React.createElement(
                  'p',
                  { key: 'desc', className: textClass },
                  softened(alert.description),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  return React.createElement(
    EmotionalCard as any,
    { title: softened('Security alerts & messages') },
    React.createElement(
      'div',
      { className: 'p-6 space-y-4' },
      body,
    ),
  );
};

export { SecurityAlerts };
export default SecurityAlerts;
